/**
 * API client for calling the Clinical RAG Flask backend.
 *
 * Reads the backend URL from the NEXT_PUBLIC_API_URL environment variable.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface Source {
  rank?: number;
  document_id: string;
  title?: string;
  version?: string;
  publication_date?: string;
  page: number;
  chunk_id: string;
  similarity_score: number;
  content?: string;
  preview: string;
}

export interface AskResponse {
  answer: string;
  sources: Source[];
}

export interface RetrieveResponse {
  sources: Source[];
}

export interface ApiError {
  error: string;
}

/**
 * POST /api/ask — full RAG pipeline (retrieve + generate).
 */
export async function askQuestion(
  question: string,
  k: number = 4
): Promise<AskResponse> {
  const res = await fetch(`${API_URL}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, k }),
  });

  if (!res.ok) {
    const body: ApiError = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}

/**
 * POST /api/retrieve — retrieval only (no LLM), for debugging and inspecting chunks.
 */
export async function retrieveChunks(
  question: string,
  k: number = 4
): Promise<RetrieveResponse> {
  const res = await fetch(`${API_URL}/api/retrieve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, k }),
  });

  if (!res.ok) {
    const body: ApiError = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}
