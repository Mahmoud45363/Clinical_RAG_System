"use client";

import { useState } from "react";
import type { Source } from "@/lib/api";

interface TopKInspectorProps {
  sources: Source[];
  kValue?: number;
}

export default function TopKInspector({ sources, kValue }: TopKInspectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedChunkId, setExpandedChunkId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!sources || sources.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm text-slate-500">No retrieved chunks to display.</p>
      </div>
    );
  }

  const filteredSources = sources.filter((s) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      s.chunk_id.toLowerCase().includes(term) ||
      (s.content || s.preview).toLowerCase().includes(term) ||
      s.document_id.toLowerCase().includes(term) ||
      (s.title && s.title.toLowerCase().includes(term)) ||
      String(s.page).includes(term)
    );
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar Summary & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-sky-700 font-bold text-sm">
            K={sources.length}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Top-{sources.length} Retrieved Chunks with Metadata
            </h3>
            <p className="text-xs text-slate-500">
              Ranked by Chroma cosine similarity vector search
            </p>
          </div>
        </div>

        {/* Quick filter */}
        <div className="relative">
          <input
            type="text"
            placeholder="Filter chunks by keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-56 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* List of Chunks */}
      <div className="space-y-4">
        {filteredSources.map((source, index) => {
          const rank = source.rank || index + 1;
          const fullText = source.content || source.preview;
          const isExpanded = expandedChunkId === source.chunk_id || sources.length <= 4;
          const isCopied = copiedId === source.chunk_id;
          const scorePercent = Math.max(0, Math.min(100, Math.round(source.similarity_score * 100)));

          return (
            <div
              key={source.chunk_id || index}
              className="group rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-sky-300 hover:shadow-md overflow-hidden"
            >
              {/* Card Header with Rank, Badges, and Score */}
              <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Rank Badge */}
                  <span className="inline-flex items-center gap-1 rounded-md bg-sky-700 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                    <span>Rank #{rank}</span>
                  </span>

                  {/* Chunk ID */}
                  <span className="inline-flex items-center rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-600/20">
                    🏷️ {source.chunk_id}
                  </span>

                  {/* Page Badge */}
                  <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                    📄 Page {source.page}
                  </span>
                </div>

                {/* Score & Copy Button */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${
                        source.similarity_score >= 0.75
                          ? "bg-emerald-100 text-emerald-800"
                          : source.similarity_score >= 0.5
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                      Score: {source.similarity_score.toFixed(4)} ({scorePercent}%)
                    </span>
                  </div>

                  <button
                    onClick={() => handleCopy(fullText, source.chunk_id)}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    title="Copy Chunk Text"
                  >
                    {isCopied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="bg-slate-50/30 px-5 py-2.5 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 font-medium">Document ID: </span>
                  <span className="font-semibold text-slate-700">{source.document_id || "CLIN-SC-2026-001"}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Title: </span>
                  <span className="font-semibold text-slate-700 truncate inline-block max-w-[140px] align-bottom" title={source.title}>
                    {source.title || "Impaired Visual Acuity Screening"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Version: </span>
                  <span className="font-semibold text-slate-700">{source.version || "1.0"}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Publication Date: </span>
                  <span className="font-semibold text-slate-700">{source.publication_date || "2026-01-01"}</span>
                </div>
              </div>

              {/* Chunk Text Content */}
              <div className="p-5">
                <div className="rounded-lg bg-slate-900 text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap selection:bg-sky-500 selection:text-white">
                  {fullText}
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Characters: {fullText.length} | Words: {fullText.split(/\s+/).filter(Boolean).length}</span>
                  <span className="text-slate-400 italic">BAAI/bge-small-en-v1.5 embedding</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
