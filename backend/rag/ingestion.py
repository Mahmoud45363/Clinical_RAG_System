"""
PDF ingestion and chunking module.

Loads the clinical PDF, attaches metadata to each page,
splits pages into chunks, and assigns a unique chunk_id to each chunk.
"""

import os
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from config import (
    PDF_PATH,
    CHUNK_SIZE,
    CHUNK_OVERLAP,
    DOCUMENT_ID,
    DOCUMENT_TITLE,
    DOCUMENT_VERSION,
    PUBLICATION_DATE,
)


def load_and_chunk_pdf(pdf_path: str | None = None) -> list:
    """
    Load the clinical PDF, enrich each page with metadata,
    split into chunks, and assign chunk IDs.

    Returns a list of LangChain Document objects ready for embedding.
    """
    path = pdf_path or PDF_PATH
    if not os.path.exists(path):
        raise FileNotFoundError(
            f"Clinical PDF not found at '{path}'. "
            "Place the PDF in the project root directory."
        )

    # Load PDF pages
    loader = PyPDFLoader(path)
    pages = loader.load()

    # Attach metadata to each page
    for i, page in enumerate(pages):
        page.metadata.update(
            {
                "document_id": DOCUMENT_ID,
                "title": DOCUMENT_TITLE,
                "version": DOCUMENT_VERSION,
                "publication_date": PUBLICATION_DATE,
                "page_number": i + 1,
            }
        )

    # Split into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
    )
    chunks = text_splitter.split_documents(pages)

    # Assign unique chunk IDs
    for idx, chunk in enumerate(chunks):
        chunk.metadata["chunk_id"] = f"{DOCUMENT_ID}-CH-{idx + 1:03d}"

    return chunks
