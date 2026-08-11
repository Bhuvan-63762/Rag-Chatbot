import logging
from langchain_huggingface import HuggingFaceEmbeddings


logger = logging.getLogger("uvicorn.error")

MODEL_NAME = "BAAI/bge-base-en-v1.5"
_embeddings = None

def get_embedding_model():
    """
    Load the embedding model only once (Singleton pattern).
    Forces local file matching to bypass remote network timeout errors.
    """
    global _embeddings

    if _embeddings is None:
        logger.info("⚡ [RAG] Loading Embedding Model into Memory (Should happen ONLY ONCE)...")
        _embeddings = HuggingFaceEmbeddings(
            model_name=MODEL_NAME,
            model_kwargs={
                "device": "cpu",
                "local_files_only": True 
            },
            encode_kwargs={
                "normalize_embeddings": True
            }
        )
        logger.info(" [RAG] Embedding Model successfully loaded from local cache.")
    
    return _embeddings