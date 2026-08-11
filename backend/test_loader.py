# from rag.pdf_loader import load_pdf
# from rag.text_splitter import split_documents
# from rag.embedding_service import get_embedding_model

# documents = load_pdf()

# chunks = split_documents(documents)

# embedding_model = get_embedding_model()

# vector = embedding_model.embed_query(
#     "What is the eligibility for B.Tech admission?"
# )

# print(f"Total Pages : {len(documents)}")
# print(f"Total Chunks : {len(chunks)}")

# print()

# print(f"Embedding Dimension : {len(vector)}")

# print()

# print(vector[:10])