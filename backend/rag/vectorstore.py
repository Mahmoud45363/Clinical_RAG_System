"""
Chroma vectorstore initialization and loading.

The vectorstore is persisted to disk so it is NOT rebuilt on every server restart.
If the persisted directory already exists (and has data), we load from it.
Otherwise, we ingest the PDF, embed the chunks, and persist.
"""

import os
import logging

from langchain_community.embeddings import FastEmbedEmbeddings
from langchain_chroma import Chroma

from config import CHROMA_PERSIST_DIR, EMBEDDING_MODEL
from rag.ingestion import load_and_chunk_pdf

logger = logging.getLogger(__name__)

# Module-level cache so we only build the embedding model and vectorstore once
_vectorstore: Chroma | None = None


def _get_embedding_function():
    """Return the FastEmbed embedding function (BAAI/bge-small-en-v1.5)."""
    return FastEmbedEmbeddings(model_name=EMBEDDING_MODEL)


def get_vectorstore() -> Chroma:
    """
    Return the Chroma vectorstore, loading from disk if persisted,
    or building from the PDF if not.

    This function caches the vectorstore in module scope so subsequent
    calls return the same instance without re-loading.
    """
    global _vectorstore

    if _vectorstore is not None:
        return _vectorstore

    embedding_fn = _get_embedding_function()

    # Check if the persisted directory already has data
    if os.path.exists(CHROMA_PERSIST_DIR) and os.listdir(CHROMA_PERSIST_DIR):
        logger.info(
            "Loading existing Chroma vectorstore from '%s'", CHROMA_PERSIST_DIR
        )
        _vectorstore = Chroma(
            persist_directory=CHROMA_PERSIST_DIR,
            embedding_function=embedding_fn,
            collection_metadata={"hnsw:space": "cosine"},
        )
    else:
        logger.info(
            "No existing vectorstore found. Ingesting PDF and building embeddings..."
        )
        chunks = load_and_chunk_pdf()
        logger.info("Loaded %d chunks from PDF", len(chunks))

        _vectorstore = Chroma.from_documents(
            documents=chunks,
            embedding=embedding_fn,
            persist_directory=CHROMA_PERSIST_DIR,
            collection_metadata={"hnsw:space": "cosine"},
        )
        logger.info("Vectorstore persisted to '%s'", CHROMA_PERSIST_DIR)

    return _vectorstore
