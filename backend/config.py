"""
Configuration module for the Clinical RAG backend.

The GROQ_API_KEY must be set in a .env file at the backend root directory.
This file is gitignored and should NEVER be committed to version control.

Create a .env file with:
    GROQ_API_KEY=your-groq-api-key-here
"""

import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Embedding model
EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"

# Chunking parameters
CHUNK_SIZE = 280
CHUNK_OVERLAP = 80

# LLM settings — low temperature for clinical grounded answers
LLM_TEMPERATURE = 0
LLM_MODEL = "openai/gpt-oss-120b"  # Groq-hosted model
LLM_BASE_URL = "https://api.groq.com/openai/v1"

# Vectorstore persistence directory
CHROMA_PERSIST_DIR = os.path.join(os.path.dirname(__file__), "chroma_db")

# PDF source document
PDF_PATH = os.path.abspath(
    os.path.join(
        os.path.dirname(__file__),
        "..",
        "impaired-visual-acuity-screening-final-recommendation.pdf",
    )
)

# Document metadata
DOCUMENT_ID = "CLIN-SC-2026-001"
DOCUMENT_TITLE = "Impaired Visual Acuity Screening – Final Recommendation"
DOCUMENT_VERSION = "1.0"
PUBLICATION_DATE = "2026-01-01"

# Default retrieval k
DEFAULT_K = 4
