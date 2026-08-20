"use client";

import React from "react";

interface AnswerCardProps {
  answer: string;
}

/**
 * Renders the LLM answer with inline citation badges.
 *
 * Citations in the format [Document ID | p. X | Chunk ID] are highlighted
 * as small styled badges instead of plain text.
 */
export default function AnswerCard({ answer }: AnswerCardProps) {
  // Split on citation pattern: [CLIN-SC-... | p. N | CLIN-SC-...-CH-NNN]
  // Also handles generic patterns like [Document ID | p. X | Chunk ID]
  const citationRegex = /(\[[^\]]*?\|\s*p\.\s*\d+\s*\|[^\]]*?\])/g;

  const parts = answer.split(citationRegex);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100">
          <svg className="h-4 w-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h2 className="text-sm font-semibold text-slate-700">Answer</h2>
      </div>

      <div className="prose prose-sm prose-slate max-w-none leading-relaxed">
        {parts.map((part, idx) => {
          if (citationRegex.test(part)) {
            // Reset lastIndex since we're reusing the regex
            citationRegex.lastIndex = 0;
            return (
              <span
                key={idx}
                className="mx-0.5 inline-flex items-center rounded-md bg-sky-50 px-2 py-0.5
                           text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20"
                title={part}
              >
                {part}
              </span>
            );
          }

          // Render plain text, preserving line breaks and markdown-like bold
          return (
            <React.Fragment key={idx}>
              {part.split("\n").map((line, lineIdx, arr) => (
                <React.Fragment key={lineIdx}>
                  {renderBold(line)}
                  {lineIdx < arr.length - 1 && <br />}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

/** Simple bold rendering for **text** patterns. */
function renderBold(text: string): React.ReactNode {
  const boldRegex = /\*\*(.*?)\*\*/g;
  const parts = text.split(boldRegex);

  return parts.map((segment, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-slate-800">
        {segment}
      </strong>
    ) : (
      <span key={i}>{segment}</span>
    )
  );
}
