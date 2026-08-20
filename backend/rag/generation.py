"""
LLM generation module.

Uses a Groq-hosted LLM via the OpenAI-compatible ChatOpenAI interface.
The system prompt enforces strict clinical grounding:
  - Only answers from retrieved context
  - Refuses if context is insufficient
  - Never diagnoses or prescribes
  - Ends every factual paragraph with a citation [Document ID | p. X | Chunk ID]
  - Appends a medical disclaimer
"""

import logging

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

from config import GROQ_API_KEY, LLM_BASE_URL, LLM_MODEL, LLM_TEMPERATURE, DEFAULT_K

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """\
You are a clinical evidence assistant. You answer questions ONLY using the \
retrieved context provided below. Follow these rules strictly:

1. If the retrieved context does not contain enough information to answer the \
question, respond: "I cannot answer this question based on the available \
clinical evidence."
2. NEVER diagnose, prescribe, or provide specific medical advice.
3. End every factual paragraph with a citation in this exact format: \
[Document ID | p. X | Chunk ID] — using the metadata from the source chunk.
4. Use clear, professional clinical language.
5. After your answer, ALWAYS append the following disclaimer on a new line:

---
**Disclaimer:** This information is for educational purposes only and does \
not constitute medical advice. Always consult a qualified healthcare \
professional for clinical decisions.

RETRIEVED CONTEXT:
{context}
"""

USER_PROMPT = "{question}"


def _format_docs(full_docs: list) -> str:
    """Format retrieved documents into a context string for the LLM."""
    parts = []
    for i, (doc, score) in enumerate(full_docs):
        meta = doc.metadata
        parts.append(
            f"[Chunk {i + 1}] "
            f"(Document ID: {meta.get('document_id', 'N/A')} | "
            f"p. {meta.get('page_number', '?')} | "
            f"Chunk ID: {meta.get('chunk_id', 'N/A')} | "
            f"Similarity: {score:.4f})\n"
            f"{doc.page_content}"
        )
    return "\n\n".join(parts)


def generate_answer(question: str, k: int | None = None) -> dict:
    """
    Run the full RAG pipeline: retrieve → format → generate.

    Returns:
        {
            "answer": str,
            "sources": [{ rank, document_id, title, version, publication_date, page, chunk_id, similarity_score, content, preview }]
        }
    """
    if not GROQ_API_KEY:
        raise ValueError(
            "GROQ_API_KEY is not set. "
            "Please add it to the .env file in the backend directory."
        )

    k = k or DEFAULT_K

    # Retrieve raw docs + scores for context formatting
    from rag.vectorstore import get_vectorstore

    vectorstore = get_vectorstore()
    raw_results = vectorstore.similarity_search_with_relevance_scores(question, k=k)

    # Build structured sources list with complete metadata
    sources = []
    for rank, (doc, score) in enumerate(raw_results, 1):
        sources.append(
            {
                "rank": rank,
                "document_id": doc.metadata.get("document_id", ""),
                "title": doc.metadata.get("title", "USPSTF Recommendation"),
                "version": doc.metadata.get("version", "1.0"),
                "publication_date": doc.metadata.get("publication_date", ""),
                "page": doc.metadata.get("page_number", 0),
                "chunk_id": doc.metadata.get("chunk_id", ""),
                "similarity_score": round(float(score), 4),
                "content": doc.page_content.strip(),
                "preview": doc.page_content[:200].strip(),
            }
        )

    # Format context for the LLM
    context = _format_docs(raw_results)

    # Build prompt
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", SYSTEM_PROMPT),
            ("human", USER_PROMPT),
        ]
    )

    # Initialize LLM — low temperature for clinical grounded answers
    llm = ChatOpenAI(
        base_url=LLM_BASE_URL,
        api_key=GROQ_API_KEY,
        model=LLM_MODEL,
        temperature=LLM_TEMPERATURE,
    )

    # Generate
    chain = prompt | llm
    response = chain.invoke({"context": context, "question": question})

    return {
        "answer": response.content,
        "sources": sources,
    }
