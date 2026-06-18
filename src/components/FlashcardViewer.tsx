"use client";

import { useState } from "react";
import type { Flashcard } from "@/lib/types";

type FlashcardViewerProps = {
  cards: Flashcard[];
};

// Shows one card at a time: question on the front, click to reveal the answer.
// Next / Previous navigation with a card counter (e.g. 3 / 12).
export default function FlashcardViewer({ cards }: FlashcardViewerProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // If the card set changes (new generation), reset to the first card during
  // render — the recommended pattern over a setState-in-effect.
  const [prevCards, setPrevCards] = useState(cards);
  if (cards !== prevCards) {
    setPrevCards(cards);
    setIndex(0);
    setRevealed(false);
  }

  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-zinc-900">Flashcards</h2>
        <p className="text-sm text-zinc-500">No flashcards were generated.</p>
      </div>
    );
  }

  const card = cards[index];

  function goTo(next: number) {
    setRevealed(false);
    setIndex(next);
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-900">Flashcards</h2>
        <span className="text-sm font-medium text-zinc-500">
          {index + 1} / {cards.length}
        </span>
      </div>

      {/* Card — click anywhere to flip between question and answer */}
      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        aria-pressed={revealed}
        className="flex min-h-[10rem] w-full flex-col items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-6 text-center transition-colors hover:bg-zinc-100"
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
          {revealed ? "Answer" : "Question"}
        </span>
        <span className="text-base text-zinc-900">
          {revealed ? card.answer : card.question}
        </span>
        <span className="mt-2 text-xs text-zinc-400">
          {revealed ? "Click to hide" : "Click to reveal answer"}
        </span>
      </button>

      {/* Navigation */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={index === cards.length - 1}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
