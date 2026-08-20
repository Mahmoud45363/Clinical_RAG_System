"""
Flask application factory and route registration for the Clinical RAG API.

Routes:
    GET  /api/health    — Health check
    POST /api/ask       — Full RAG pipeline (retrieve + generate)
    POST /api/retrieve  — Retrieval only (no LLM call, useful for debugging)

Run with:
    python app.py
    # or
    flask run --port 5000
"""

import logging
import sys
import os

from flask import Flask, request, jsonify
from flask_cors import CORS

# Add backend directory to path so config and rag modules can be imported
sys.path.insert(0, os.path.dirname(__file__))

from rag.retrieval import retrieve_with_similarity
from rag.generation import generate_answer
from rag.vectorstore import get_vectorstore

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------
def create_app() -> Flask:
    app = Flask(__name__)

    # Enable CORS so the Next.js frontend (different port) can call the API
    CORS(app)

    # ------------------------------------------------------------------
    # Warm up the vectorstore at startup (loads from disk or ingests PDF)
    # ------------------------------------------------------------------
    with app.app_context():
        try:
            logger.info("Initializing vectorstore...")
            get_vectorstore()
            logger.info("Vectorstore ready.")
        except FileNotFoundError as e:
            logger.warning("Vectorstore init skipped: %s", e)
        except Exception as e:
            logger.error("Failed to initialize vectorstore: %s", e)

    # ------------------------------------------------------------------
    # Routes
    # ------------------------------------------------------------------

    @app.route("/api/health", methods=["GET"])
    def health():
        """Simple health check."""
        return jsonify({"status": "ok"})

    @app.route("/api/ask", methods=["POST"])
    def ask():
        """
        Full RAG pipeline: retrieve → format → generate.

        Request body: { "question": "..." }
        Response:      { "answer": "...", "sources": [...] }
        """
        data = request.get_json(silent=True) or {}
        question = (data.get("question") or "").strip()

        if not question:
            return jsonify({"error": "The 'question' field is required and cannot be empty."}), 400

        k = data.get("k", 4)
        try:
            k = int(k)
        except (TypeError, ValueError):
            k = 4

        try:
            result = generate_answer(question, k=k)
            return jsonify(result)
        except Exception as e:
            logger.exception("Error in /api/ask")
            return jsonify({"error": "An internal error occurred while generating the answer. Please try again later."}), 500

    @app.route("/api/retrieve", methods=["POST"])
    def retrieve():
        """
        Retrieval only — returns matched chunks with similarity scores,
        without calling the LLM. Useful for debugging and evaluation.

        Request body: { "question": "...", "k": 4 }
        Response:      { "sources": [...] }
        """
        data = request.get_json(silent=True) or {}
        question = (data.get("question") or "").strip()

        if not question:
            return jsonify({"error": "The 'question' field is required and cannot be empty."}), 400

        k = data.get("k", 4)
        try:
            k = int(k)
        except (TypeError, ValueError):
            return jsonify({"error": "'k' must be an integer."}), 400

        try:
            sources = retrieve_with_similarity(question, k=k)
            return jsonify({"sources": sources})
        except Exception as e:
            logger.exception("Error in /api/retrieve")
            return jsonify({"error": "An internal error occurred during retrieval. Please try again later."}), 500

    return app


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
