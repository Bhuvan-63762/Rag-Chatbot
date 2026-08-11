from pathlib import Path
import re

from langchain_community.document_loaders import PyMuPDFLoader

BASE_DIR = Path(__file__).resolve().parents[1]

PDF_PATH = BASE_DIR / "documents" / "IIT_Delhi.pdf"


def load_pdf():
    """
    Load the brochure PDF and clean extracted text.
    Returns a list of LangChain Document objects.
    """

    if not PDF_PATH.exists():
        raise FileNotFoundError(f"PDF not found: {PDF_PATH}")

    loader = PyMuPDFLoader(str(PDF_PATH))
    documents = loader.load()

    # Clean extracted text
    for doc in documents:
        text = doc.page_content

        # Fix ₹ symbol (r13,250 -> ₹13,250)
        text = re.sub(r"\br(?=\d)", "₹", text)

        # Remove multiple spaces
        text = re.sub(r"[ \t]+", " ", text)

        # Remove excessive blank lines
        text = re.sub(r"\n{3,}", "\n\n", text)

        doc.page_content = text

    return documents
