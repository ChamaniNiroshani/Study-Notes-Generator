"use client";

import { useState } from "react";
import type { InputMode, StudyResult } from "@/lib/types";
import { STUB_RESULT } from "@/lib/stubData";

const TABS: { id: InputMode; label: string }[] = [
  { id: "text", label: "Paste text" },
  { id: "topic", label: "Topic" },
  { id: "pdf", label: "Upload PDF" },
];

export default function Home() {
  const [mode, setMode] = useState<InputMode>("text");
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StudyResult | null>(null);

  // Phase 1: no backend. Generate just shows hard-coded stub data after a short
  // fake delay so the loading state is visible.
  // TODO: Phase 3 — call POST /api/generate and render the real result.
  async function handleGenerate() {
    setError(null);

    if (mode === "text" && text.trim() === "") {
      setError("Please paste some text first.");
      return;
    }
    if (mode === "topic" && topic.trim() === "") {
      setError("Please enter a topic first.");
      return;
    }
    if (mode === "pdf" && !file) {
      setError("Please choose a PDF file first.");
      return;
    }

    setLoading(true);
    setResult(null);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setResult(STUB_RESULT);
    setLoading(false);
  }

  return (
    <div className="min-h-full w-full bg-zinc-50 px-4 py-8 text-zinc-900 sm:px-6 sm:py-12">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            AI Study-Notes Generator
          </h1>
          <p className="text-sm text-zinc-600 sm:text-base">
            Paste lecture text, type a topic, or upload a PDF to get structured
            notes and Q&amp;A flashcards.
          </p>
        </header>

        {/* Input card */}
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Input mode"
            className="mb-4 flex gap-1 rounded-lg bg-zinc-100 p-1"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={mode === tab.id}
                onClick={() => setMode(tab.id)}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  mode === tab.id
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Mode-specific input */}
          <div className="min-h-[8rem]">
            {mode === "text" && (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your lecture notes or any study material here..."
                className="h-48 w-full resize-y rounded-lg border border-zinc-300 bg-white p-3 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
              />
            )}

            {mode === "topic" && (
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. The French Revolution, Newton's laws of motion..."
                className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200"
              />
            )}

            {mode === "pdf" && (
              <div className="space-y-3">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 p-8 text-center transition-colors hover:border-zinc-400">
                  <span className="text-sm font-medium text-zinc-700">
                    Click to choose a PDF
                  </span>
                  <span className="text-xs text-zinc-500">Only .pdf files</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                {file && (
                  <p className="text-sm text-zinc-700">
                    Selected: <span className="font-medium">{file.name}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Generate + error */}
          <div className="mt-4 flex flex-col gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  aria-hidden
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}
              {loading ? "Generating..." : "Generate"}
            </button>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </div>
        </section>

        {/* Results (stub for now) */}
        {result && (
          <section className="grid gap-6 md:grid-cols-2">
            {/* Notes panel — Phase 2 will replace with a dedicated component */}
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="mb-3 text-lg font-semibold">{result.title}</h2>
              <div className="space-y-4">
                {result.notes.map((note, i) => (
                  <div key={i}>
                    <h3 className="font-medium text-zinc-900">{note.heading}</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-zinc-700">
                      {note.points.map((point, j) => (
                        <li key={j}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Flashcards — Phase 2 will replace with a click-to-reveal viewer */}
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="mb-3 text-lg font-semibold">
                Flashcards ({result.flashcards.length})
              </h2>
              <ul className="space-y-3">
                {result.flashcards.map((card, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 p-3"
                  >
                    <p className="text-sm font-medium text-zinc-900">
                      Q: {card.question}
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">A: {card.answer}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
