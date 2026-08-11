from langchain_ollama import ChatOllama

from rag.retriever import get_retriever


MODEL_NAME = "phi3:mini"


llm = ChatOllama(
    model=MODEL_NAME,
    temperature=0
)


def ask_question(question: str):

    retriever = get_retriever()

    documents = retriever.invoke(question)

    context = "\n\n".join(
        doc.page_content for doc in documents
    )

    prompt = f"""
You are an AI assistant for IIT Delhi admissions.

Answer ONLY using the context below.

If the answer is not found in the context, reply:

"I couldn't find that information in the brochure."

Context:
{context}

Question:
{question}

Answer:
"""

    response = llm.invoke(prompt)

    return {
        "answer": response.content,
        "sources": [
            {
                "page": doc.metadata.get("page")
            }
            for doc in documents
        ]
    }