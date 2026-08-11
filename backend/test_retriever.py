# from rag.retriever import get_retriever

# retriever = get_retriever()

# query = "What is the eligibility criteria for B.Tech admission?"

# results = retriever.invoke(query)

# print(f"Retrieved {len(results)} chunks\n")

# for i, doc in enumerate(results, start=1):
#     print("=" * 80)
#     print(f"Chunk {i}")
#     print(f"Page: {doc.metadata.get('page')}")
#     print()
#     print(doc.page_content[:500])
#     print()