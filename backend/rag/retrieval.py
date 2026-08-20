"""
Retrieval module.

Performs similarity search against the Chroma vectorstore and returns
structured results with scores and complete metadata.
"""

from config import DEFAULT_K
from rag.vectorstore import get_vectorstore


def retrieve_with_similarity(question: str, k: int | None = None) -> list[dict]:
    """
    Retrieve the top-K most relevant chunks for the given question.

    Returns a list of dicts:
        {
            "rank": int,
            "document_id": str,
            "title": str,
            "version": str,
            "publication_date": str,
            "page": int,
            "chunk_id": str,
            "similarity_score": float,
            "content": str,
            "preview": str
        }
    """
    k = k or DEFAULT_K
    vectorstore = get_vectorstore()
    results = vectorstore.similarity_search_with_relevance_scores(question, k=k)

    sources = []
    for rank, (doc, score) in enumerate(results, 1):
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
    return sources
