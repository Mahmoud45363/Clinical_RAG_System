"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ChatInput from "@/components/ChatInput";
import AnswerCard from "@/components/AnswerCard";
import SourcesPanel from "@/components/SourcesPanel";
import TopKInspector from "@/components/TopKInspector";
import LoadingState from "@/components/LoadingState";
import { askQuestion, retrieveChunks, type AskResponse, type Source } from "@/lib/api";
import { isAuthenticated, getSession, logout } from "@/lib/auth";

type ActiveTab = "answer" | "chunks";

export default function Home() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMode, setLoadingMode] = useState<"ask" | "retrieve">("ask");
  const [result, setResult] = useState<AskResponse | null>(null);
  const [retrievedSources, setRetrievedSources] = useState<Source[] | null>(null);
  const [lastQuery, setLastQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<ActiveTab>("answer");
  const [error, setError] = useState<string | null>(null);
  const [selectedK, setSelectedK] = useState<number>(4);

  const session = typeof window !== "undefined" ? getSession() : null;

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated()) {
      router.replace("/login");
    }
  }, [router]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!mounted || !isAuthenticated()) return null;


  const handleSubmit = async (question: string, k: number, mode: "ask" | "retrieve") => {
    setIsLoading(true);
    setLoadingMode(mode);
    setError(null);
    setLastQuery(question);
    setSelectedK(k);

    try {
      if (mode === "ask") {
        const data = await askQuestion(question, k);
        setResult(data);
        setRetrievedSources(data.sources);
        setActiveTab("answer");
      } else {
        // Fast retrieve mode
        const data = await retrieveChunks(question, k);
        setRetrievedSources(data.sources);
        setResult(null);
        setActiveTab("chunks");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please make sure the backend is running at http://localhost:5000."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const currentSources = result?.sources || retrievedSources || [];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* User bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-[10px] font-bold text-white uppercase">
            {session?.username?.charAt(0) || "U"}
          </div>
          <span className="text-sm font-medium text-slate-700">
            {session?.username || "User"}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          Logout
        </button>
      </div>

      {/* Disclaimer banner */}
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center">
        <p className="text-xs font-medium text-amber-800">
          <span className="mr-1.5 inline-flex items-center rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
            Notice
          </span>
          Educational demo only — not medical advice. Always consult a qualified healthcare professional.
        </p>
      </div>

      {/* Main content */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 shadow-sm ring-1 ring-sky-200">
            <svg className="h-7 w-7 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Clinical RAG Assistant & Top-K Chunks Inspector
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 max-w-xl mx-auto">
            USPSTF Impaired Visual Acuity Screening Recommendation. Answers are grounded in the clinical PDF with citations and verifiable Top-K chunks.
          </p>
        </div>

        {/* Question & Top-K input */}
        <div className="mb-6">
          <ChatInput onSubmit={handleSubmit} isLoading={isLoading} />
        </div>

        {/* Results area */}
        <div className="space-y-4">
          {/* Loading */}
          {isLoading && <LoadingState />}

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100">
                  <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-red-800">Request Failed</h3>
                  <p className="mt-1 text-xs text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Tab Navigation Header (when results or chunks exist) */}
          {(result || (retrievedSources && retrievedSources.length > 0)) && (
            <div className="border-b border-slate-200">
              <nav className="flex space-x-2" aria-label="Tabs">
                {result && (
                  <button
                    onClick={() => setActiveTab("answer")}
                    className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-semibold transition-colors ${
                      activeTab === "answer"
                        ? "border-sky-600 text-sky-600"
                        : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                    }`}
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    Clinical Answer
                  </button>
                )}

                <button
                  onClick={() => setActiveTab("chunks")}
                  className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-semibold transition-colors ${
                    activeTab === "chunks"
                      ? "border-sky-600 text-sky-600"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                  }`}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>Top-{currentSources.length} Chunks & Metadata</span>
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                    {currentSources.length}
                  </span>
                </button>
              </nav>
            </div>
          )}

          {/* Active Tab View */}
          {!isLoading && result && activeTab === "answer" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <AnswerCard answer={result.answer} />
              <SourcesPanel sources={result.sources} />
            </div>
          )}

          {!isLoading && activeTab === "chunks" && currentSources.length > 0 && (
            <div className="animate-in fade-in duration-200">
              <TopKInspector sources={currentSources} kValue={selectedK} />
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && !result && !retrievedSources && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-10 text-center shadow-xs">
              <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <svg className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-slate-700">Ready to Query Clinical Evidence</h3>
              <p className="mt-1 text-xs text-slate-500">
                Enter your question above to generate grounded answers with cited evidence or inspect retrieved Top-K chunks.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-4 text-center">
        <p className="text-xs text-slate-400">
          Clinical RAG Pipeline · BAAI/bge-small-en-v1.5 + Chroma Vectorstore + Groq LLM
        </p>
      </footer>
    </div>
  );
}
