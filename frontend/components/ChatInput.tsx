"use client";

import { useState, FormEvent } from "react";

interface ChatInputProps {
  onSubmit: (question: string, k: number, mode: "ask" | "retrieve") => void;
  isLoading: boolean;
}

export default function ChatInput({ onSubmit, isLoading }: ChatInputProps) {
  const [question, setQuestion] = useState("");
  const [k, setK] = useState<number>(4);

  const handleSubmit = (e: FormEvent, mode: "ask" | "retrieve" = "ask") => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;
    onSubmit(trimmed, k, mode);
  };

  const sampleQuestions = [
    "What does the USPSTF recommend for vision screening in children?",
    "What screening tests are evaluated for visual acuity?",
    "What are the harms of screening for impaired visual acuity?",
  ];

  return (
    <div className="w-full space-y-3">
      <form onSubmit={(e) => handleSubmit(e, "ask")} className="w-full">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Question input */}
          <div className="relative flex-1">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a clinical question or search keywords (e.g., visual acuity in children)…"
              disabled={isLoading}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm
                         text-slate-900 placeholder-slate-400 shadow-sm
                         focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20
                         disabled:bg-slate-50 disabled:text-slate-400
                         transition-colors duration-150"
            />
            {question && (
              <button
                type="button"
                onClick={() => setQuestion("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>

          {/* Top-K Selector */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-2 shadow-sm self-start sm:self-auto">
            <span className="text-xs font-semibold text-slate-600">Top-K:</span>
            <select
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              disabled={isLoading}
              className="bg-transparent text-xs font-bold text-sky-700 focus:outline-none cursor-pointer"
            >
              <option value={2}>2 chunks</option>
              <option value={3}>3 chunks</option>
              <option value={4}>4 chunks (default)</option>
              <option value={5}>5 chunks</option>
              <option value={6}>6 chunks</option>
              <option value={8}>8 chunks</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isLoading || !question.trim()}
              className="flex-1 sm:flex-initial rounded-xl bg-sky-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm
                         hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500/40
                         disabled:bg-slate-300 disabled:cursor-not-allowed
                         transition-colors duration-150 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path
                      d="M4 12a8 8 0 018-8"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="opacity-75"
                    />
                  </svg>
                  Processing…
                </span>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Ask RAG
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => handleSubmit(e, "retrieve")}
              disabled={isLoading || !question.trim()}
              title="Inspect Top-K chunks without calling LLM"
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3.5 text-xs font-semibold text-slate-700 shadow-sm
                         hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400/20
                         disabled:opacity-50 disabled:cursor-not-allowed
                         transition-colors duration-150 whitespace-nowrap"
            >
              Inspect Chunks
            </button>
          </div>
        </div>
      </form>

      {/* Suggested Questions */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-500">
        <span className="font-medium text-slate-400">Suggestions:</span>
        {sampleQuestions.map((sq, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setQuestion(sq)}
            className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50 transition-colors duration-150 truncate max-w-[280px]"
          >
            {sq}
          </button>
        ))}
      </div>
    </div>
  );
}
