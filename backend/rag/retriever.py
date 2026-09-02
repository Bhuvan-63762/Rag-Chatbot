import logging
import re
from rag.vector_store import get_vector_store
from langchain_community.retrievers import BM25Retriever

logger = logging.getLogger("uvicorn.error")

_vector_store_instance = None
_bm25_retriever_instance = None
_hybrid_retriever_instance = None

FETCH_MULTIPLIER = 3
VECTOR_WEIGHT = 0.7
BM25_WEIGHT = 0.3


def _clean_query_text(query: str) -> str:
    """
    Strips history wrapper markers if present, preventing conversational noise
    from diluting vector/BM25 candidate matching.
    """
    if "New question:" in query:
        return query.split("New question:")[-1].strip()
    return query.strip()


class CustomHybridRetriever:
    """
    Hybrid retriever using Reciprocal Rank Fusion (RRF). Blends vector rank
    positions with BM25 keyword matching to normalize raw distances.
    """

    def __init__(self, vector_store, bm25_retriever, k: int = 10, rrf_k: int = 60):
        self.vector_store = vector_store
        self.bm25_retriever = bm25_retriever
        self.k = k
        self.rrf_k = rrf_k

    def invoke(self, query: str):
        search_query = _clean_query_text(query)
        fetch_n = self.k * FETCH_MULTIPLIER

        # --- Vector search execution ---
        try:
            vec_docs = self.vector_store.similarity_search(search_query, k=fetch_n)
        except Exception:
            logger.exception("Vector similarity search failed")
            vec_docs = []

        # --- BM25 search execution ---
        try:
            bm25_docs = self.bm25_retriever.invoke(search_query)[:fetch_n]
        except Exception:
            logger.exception("BM25 retrieval failed")
            bm25_docs = []

        if not vec_docs and not bm25_docs:
            logger.info(f"[RAG] No results from either retriever for query: {search_query!r}")
            return []

        # --- Reciprocal Rank Fusion ---
        scores = {}
        content_to_doc = {}

        for rank, doc in enumerate(vec_docs):
            key = doc.page_content
            content_to_doc[key] = doc
            scores[key] = scores.get(key, 0.0) + VECTOR_WEIGHT / (self.rrf_k + rank + 1)

        for rank, doc in enumerate(bm25_docs):
            key = doc.page_content
            content_to_doc.setdefault(key, doc)
            scores[key] = scores.get(key, 0.0) + BM25_WEIGHT / (self.rrf_k + rank + 1)

        ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)

        results = []
        included_keys = set()

        # Guarantee top semantic vector match makes it through
        if vec_docs:
            top_vector_doc = vec_docs[0]
            top_key = top_vector_doc.page_content
            fused_val = scores.get(top_key, 0.0)

            # FIX: Safely store score in metadata dictionary instead of calling setattr on Document
            top_vector_doc.metadata = {
                **top_vector_doc.metadata,
                "score": fused_val,
                "rrf_score": fused_val,
                "guaranteed_top_vector": True,
            }
            results.append(top_vector_doc)
            included_keys.add(top_key)

        for key, fused_score in ranked:
            if len(results) >= self.k:
                break
            if key in included_keys:
                continue
            doc = content_to_doc[key]
            # FIX: Safely store score in metadata dictionary
            doc.metadata = {
                **doc.metadata,
                "score": fused_score,
                "rrf_score": fused_score,
            }
            results.append(doc)
            included_keys.add(key)

        logger.info(
            f"[RAG] query={search_query!r} vec_hits={len(vec_docs)} bm25_hits={len(bm25_docs)} "
            f"fused_returned={len(results)}"
        )

        return results


def get_retriever(k: int = 10):
    global _vector_store_instance, _bm25_retriever_instance, _hybrid_retriever_instance

    if _hybrid_retriever_instance is not None:
        return _hybrid_retriever_instance

    logger.info("🔍 [RAG] Initializing Custom Hybrid Retriever components...")

    try:
        _vector_store_instance = get_vector_store()
    except Exception:
        logger.exception("❌ [RAG] Vector store initialization failed")
        raise

    if _bm25_retriever_instance is None:
        try:
            logger.info("⚡ [RAG] Building static BM25 index from database records (Happens ONCE)...")
            all_docs = _vector_store_instance.get()

            from langchain_core.documents import Document
            documents = [
                Document(page_content=text, metadata=meta or {})
                for text, meta in zip(all_docs.get("documents", []), all_docs.get("metadatas", []))
            ]

            if documents:
                _bm25_retriever_instance = BM25Retriever.from_documents(documents)
                _bm25_retriever_instance.k = k * FETCH_MULTIPLIER
                logger.info("✅ [RAG] BM25 keyword index successfully generated.")
            else:
                logger.warning("⚠️ [RAG] Vector store is empty. BM25 indexing skipped.")
        except Exception:
            logger.exception("❌ [RAG] BM25 indexing failed")

    if _bm25_retriever_instance is not None:
        _hybrid_retriever_instance = CustomHybridRetriever(
            vector_store=_vector_store_instance,
            bm25_retriever=_bm25_retriever_instance,
            k=k,
        )
        logger.info("🚀 [RAG] Hybrid Search Engine (RRF) fully operational.")
    else:
        class _VectorOnlyFallback:
            def __init__(self, store, fetch_k):
                self.store = store
                self.k = fetch_k

            def invoke(self, query):
                clean_q = _clean_query_text(query)
                docs = self.store.similarity_search(clean_q, k=self.k)
                for d in docs:
                    # FIX: Safely store fallback score in metadata dictionary
                    d.metadata["score"] = 0.0
                return docs

        _hybrid_retriever_instance = _VectorOnlyFallback(_vector_store_instance, k)
        logger.warning("⚠️ [RAG] Falling back to vector-only retrieval")

    return _hybrid_retriever_instance
