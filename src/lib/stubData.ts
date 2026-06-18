import type { StudyResult } from "./types";

// TODO: Phase 3 — replace this stub with the real LLM-generated result from /api/generate.
// Used in Phase 1 & 2 so the layout and results components can be built and seen
// before any backend exists.
export const STUB_RESULT: StudyResult = {
  title: "Photosynthesis — Overview",
  notes: [
    {
      heading: "What is photosynthesis?",
      points: [
        "The process plants use to convert light energy into chemical energy.",
        "Takes place mainly in the chloroplasts of leaf cells.",
        "Produces glucose (food) and releases oxygen as a by-product.",
      ],
    },
    {
      heading: "The two main stages",
      points: [
        "Light-dependent reactions: occur in the thylakoid membranes and capture light.",
        "Calvin cycle (light-independent): occurs in the stroma and builds sugars.",
      ],
    },
    {
      heading: "Why it matters",
      points: [
        "Forms the base of most food chains on Earth.",
        "Removes carbon dioxide and adds oxygen to the atmosphere.",
      ],
    },
  ],
  flashcards: [
    {
      question: "Where in the cell does photosynthesis mainly occur?",
      answer: "In the chloroplasts.",
    },
    {
      question: "What gas is released as a by-product of photosynthesis?",
      answer: "Oxygen.",
    },
    {
      question: "What are the two main stages of photosynthesis?",
      answer: "The light-dependent reactions and the Calvin cycle.",
    },
    {
      question: "What simple sugar does photosynthesis produce?",
      answer: "Glucose.",
    },
  ],
};
