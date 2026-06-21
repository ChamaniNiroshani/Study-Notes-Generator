"use client";

import { useState } from "react";
import type { InputMode, StudyResult } from "@/lib/types";
import { MAX_INPUT_CHARS, MAX_PDF_BYTES } from "@/lib/constants";
import NotesPanel from "@/components/NotesPanel";
import FlashcardViewer from "@/components/FlashcardViewer";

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
  const [truncated, setTruncated] = useState(false);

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
    if (mode === "pdf" && file && file.size > MAX_PDF_BYTES) {
      setError("That PDF is too large (max 10 MB).");
      return;
    }

    setLoading(true);
    setResult(null);
    setTruncated(false);

    try {
      let res: Response;
      if (mode === "pdf" && file) {
        const form = new FormData();
        form.append("file", file);
        // No Content-Type header — the browser sets the multipart boundary.
        res = await fetch("/api/generate", { method: "POST", body: form });
      } else {
        res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            input: mode === "text" ? text : topic,
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Something went wrong. Please try again.");
        return;
      }
      setResult(data as StudyResult);
      setTruncated(Boolean(data?.truncated));
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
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

            <p className="text-xs text-zinc-500">
              Limits: up to {MAX_INPUT_CHARS.toLocaleString()} characters of text
              · PDFs up to {Math.round(MAX_PDF_BYTES / (1024 * 1024))} MB. Longer
              input is trimmed before generating.
            </p>
          </div>
        </section>

        {/* Results */}
        {result && (
          <div className="flex flex-col gap-4">
            {truncated && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Heads up: this PDF was long, so only the first part was used to
                generate these notes.
              </p>
            )}
            <section className="grid items-start gap-6 md:grid-cols-2">
              <NotesPanel title={result.title} notes={result.notes} />
              <FlashcardViewer cards={result.flashcards} />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
