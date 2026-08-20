"use client";

import { useState } from "react";
import type { Source } from "@/lib/api";

interface SourcesPanelProps {
  sources: Source[];
}

/**
 * Collapsible panel listing retrieved chunks with chunk_id,
 * page number, similarity score, and full text preview.
 */
export default function SourcesPanel({ sources }: SourcesPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedIndices, setExpandedIndices] = useState<Record<number, boolean>>({});

  if (!sources || !sources.length) return null;

  const toggleExpand = (idx: number) => {
    setExpandedIndices((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-6 py-4 text-left
                   hover:bg-slate-50 transition-colors duration-150"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-slate-700">
            Retrieved Sources ({sources.length} Top Chunks)
          </h3>
        </div>
        <svg
          className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="border-t border-slate-100 px-6 pb-5 pt-3">
          <div className="space-y-3">
            {sources.map((source, idx) => {
              const fullText = source.content || source.preview;
              const isExpanded = expandedIndices[idx];

              return (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 transition-colors"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold text-white">
                        #{source.rank || idx + 1}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-600/20">
                        {source.chunk_id}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                        p. {source.page}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        source.similarity_score >= 0.75
                          ? "bg-emerald-100 text-emerald-800"
                          : source.similarity_score >= 0.5
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      Score: {source.similarity_score.toFixed(4)}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-700 font-mono bg-white p-3 rounded border border-slate-200/60">
                    {isExpanded ? fullText : `${fullText.slice(0, 220)}${fullText.length > 220 ? "..." : ""}`}
                  </p>

                  {fullText.length > 220 && (
                    <button
                      onClick={() => toggleExpand(idx)}
                      className="mt-2 text-[11px] font-semibold text-sky-600 hover:text-sky-800 underline"
                    >
                      {isExpanded ? "Show less" : "Show full chunk text"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
