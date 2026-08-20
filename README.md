# Clinical RAG Web Application

A full-stack web application that wraps a Clinical RAG (Retrieval-Augmented Generation) pipeline into an API + frontend. The system answers clinical questions about the **USPSTF Impaired Visual Acuity Screening** recommendation, grounded in the source PDF with cited evidence.

---

## Architecture

```
┌──────────────────────┐         ┌─────────────────────────┐
│   Next.js Frontend   │  HTTP   │     Flask Backend        │
│   (port 3000)        │ ──────► │     (port 5000)          │
│                      │         │                          │
│  • ChatInput         │         │  POST /api/ask           │
│  • AnswerCard        │         │  POST /api/retrieve      │
│  • SourcesPanel      │         │  GET  /api/health        │
│  • LoadingState      │         │                          │
└──────────────────────┘         │  RAG Pipeline:           │
                                 │  PDF → Chunks → Embed    │
                                 │  → Chroma → Retrieve     │
                                 │  → Groq LLM → Answer     │
                                 └─────────────────────────┘
```

## Prerequisites

- **Python 3.10+** (for the backend)
- **Node.js 18+** and **npm** (for the frontend)
- A **Groq API key** (get one at [console.groq.com/keys](https://console.groq.com/keys))
- The clinical PDF file: `impaired-visual-acuity-screening-final-recommendation.pdf` placed in the **project root** directory

---

## Setup

### 1. Clone & place the PDF

```bash
# Ensure the PDF is in the project root:
# ./impaired-visual-acuity-screening-final-recommendation.pdf
```

### 2. Backend setup

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Set up your Groq API key
copy .env.example .env       # Windows
# cp .env.example .env       # macOS/Linux

# Edit .env and paste your actual GROQ_API_KEY
```

> ⚠️ **Never commit the `.env` file.** It is listed in `.gitignore`.

### 3. Frontend setup

```bash
cd frontend

# Install dependencies
npm install

# Set up the backend URL
copy .env.local.example .env.local       # Windows
# cp .env.local.example .env.local       # macOS/Linux

# The default NEXT_PUBLIC_API_URL=http://localhost:5000 should work
```

---

## Running

### Start the backend (port 5000)

```bash
cd backend
python app.py
# or: flask run --port 5000
```

On first run, the backend will:
1. Load the clinical PDF
2. Split it into chunks
3. Embed the chunks using BAAI/bge-small-en-v1.5
4. Persist the Chroma vectorstore to `backend/chroma_db/`

Subsequent restarts load from disk instantly (no re-embedding).

### Start the frontend (port 3000)

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints

| Method | Endpoint         | Description                            |
| ------ | ---------------- | -------------------------------------- |
| GET    | `/api/health`    | Health check → `{"status": "ok"}`      |
| POST   | `/api/ask`       | Full RAG pipeline (retrieve + generate)|
| POST   | `/api/retrieve`  | Retrieval only (no LLM, for debugging) |

### POST `/api/ask`

**Request:**
```json
{ "question": "What does the USPSTF recommend for vision screening?" }
```

**Response:**
```json
{
  "answer": "The USPSTF recommends... [CLIN-SC-2026-001 | p. 3 | CLIN-SC-2026-001-CH-012]",
  "sources": [
    {
      "document_id": "CLIN-SC-2026-001",
      "page": 3,
      "chunk_id": "CLIN-SC-2026-001-CH-012",
      "similarity_score": 0.8542,
      "preview": "The USPSTF recommends vision screening for all children aged..."
    }
  ]
}
```

### POST `/api/retrieve`

**Request:**
```json
{ "question": "vision screening children", "k": 4 }
```

**Response:**
```json
{
  "sources": [
    { "document_id": "...", "page": 3, "chunk_id": "...", "similarity_score": 0.81, "preview": "..." }
  ]
}
```

---

## Project Structure

```
.
├── README.md
├── impaired-visual-acuity-screening-final-recommendation.pdf   # Source PDF
│
├── backend/
│   ├── app.py                 # Flask app factory + routes
│   ├── config.py              # Configuration (env vars, model params)
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example           # Template for GROQ_API_KEY
│   ├── .gitignore             # Ignores .env and chroma_db/
│   └── rag/
│       ├── __init__.py
│       ├── ingestion.py       # PDF loading + chunking
│       ├── vectorstore.py     # Chroma init/load (persisted)
│       ├── retrieval.py       # Similarity search
│       └── generation.py      # LLM call + system prompt
│
└── frontend/
    ├── app/
    │   ├── page.tsx           # Main QA interface
    │   ├── layout.tsx         # Root layout
    │   └── globals.css        # Tailwind + base styles
    ├── components/
    │   ├── ChatInput.tsx      # Question input + submit button
    │   ├── AnswerCard.tsx     # Answer text with citation badges
    │   ├── SourcesPanel.tsx   # Collapsible retrieved chunks
    │   └── LoadingState.tsx   # Loading skeleton
    ├── lib/
    │   └── api.ts             # Typed fetch wrapper for backend API
    └── .env.local.example     # Template for NEXT_PUBLIC_API_URL
```

---

## Security Notes

- The **Groq API key** is loaded from a `.env` file that is gitignored — it is never hardcoded.
- The backend returns **generic error messages** to clients and logs detailed errors server-side only.
- The LLM is configured with **temperature 0.2** for grounded, deterministic clinical answers.
- The system prompt enforces that the LLM **never diagnoses or prescribes**.

