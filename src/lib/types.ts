// Shared types matching the DATA CONTRACT every generate returns.

export type NoteSection = {
  heading: string;
  points: string[];
};

export type Flashcard = {
  question: string;
  answer: string;
};

export type StudyResult = {
  title: string;
  notes: NoteSection[];
  flashcards: Flashcard[];
};

// The three ways a user can supply study material.
export type InputMode = "text" | "topic" | "pdf";
