from rag.pdf_loader import load_pdf
from rag.text_splitter import split_documents
from rag.vector_store import get_vector_store


def ingest():

    print("Loading PDF...")
    documents = load_pdf()

    print("Splitting PDF...")
    chunks = split_documents(documents)

    print(f"Total Chunks: {len(chunks)}")

    vector_store = get_vector_store()

    print("Saving to ChromaDB...")

    vector_store.add_documents(chunks)

    print("Ingestion Completed Successfully!")


if __name__ == "__main__":
    ingest()