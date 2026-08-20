"use client";

/**
 * Loading state component displayed while the backend is processing a question.
 */
export default function LoadingState() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50">
          <svg className="h-5 w-5 animate-spin text-sky-600" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
            <path
              d="M4 12a8 8 0 018-8"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className="opacity-75"
            />
          </svg>
        </div>
        <div className="flex-1 pt-1">
          <h3 className="text-sm font-semibold text-slate-700">Analyzing clinical evidence…</h3>
          <p className="mt-1 text-xs text-slate-500">
            Retrieving relevant document chunks and generating a grounded answer. This may take a few seconds.
          </p>
          {/* Skeleton lines */}
          <div className="mt-4 space-y-2.5">
            <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-4/6 animate-pulse rounded bg-slate-100" />
            <div className="h-3 w-3/6 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}
