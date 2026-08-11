from pathlib import Path

from langchain_chroma import Chroma

from rag.embedding_service import get_embedding_model

BASE_DIR = Path(__file__).resolve().parents[1]

CHROMA_DB_PATH = BASE_DIR / "chroma_db"

COLLECTION_NAME = "iit_delhi"


def get_vector_store():
    """
    Create or load the ChromaDB vector store.
    """

    embedding_model = get_embedding_model()

    vector_store = Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=embedding_model,
        persist_directory=str(CHROMA_DB_PATH),
    )

    return vector_store