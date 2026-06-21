import Anthropic from "@anthropic-ai/sdk";
import type { StudyResult } from "./types";
import { GENERATION_MODEL, MAX_INPUT_CHARS } from "./constants";

// One shared generation pipeline used by both the paste-text/topic route and
// (Phase 4) the PDF path. Builds a strict JSON prompt, calls the Anthropic
// Messages API once, and parses the response defensively.

const SYSTEM_PROMPT = `You are a study assistant that turns study material into structured notes and Q&A flashcards.
Respond with ONLY a single JSON object — no prose, no explanation, no markdown code fences.
The JSON must match exactly this shape:
{
  "title": "string — a short title for the material",
  "notes": [
    { "heading": "string", "points": ["string", "string"] }
  ],
  "flashcards": [
    { "question": "string", "answer": "string" }
  ]
}
Aim for 3-6 note sections (each with 2-5 concise bullet points) and 5-12 flashcards.
Keep points and answers short and factual.`;

type GenerateMode = "text" | "topic";

function buildUserPrompt(mode: GenerateMode, input: string): string {
  if (mode === "topic") {
    return `Generate study notes and flashcards about the following topic:\n\n${input}`;
  }
  return `Generate study notes and flashcards from the following study material:\n\n${input}`;
}

// Strip a leading/trailing markdown code fence (```json ... ```) if the model
// added one despite instructions, then return the inner text.
function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

// Validate the parsed object loosely matches the DATA CONTRACT.
function isStudyResult(value: unknown): value is StudyResult {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.title !== "string") return false;
  if (!Array.isArray(v.notes) || !Array.isArray(v.flashcards)) return false;
  const notesOk = v.notes.every(
    (n) =>
      typeof n === "object" &&
      n !== null &&
      typeof (n as Record<string, unknown>).heading === "string" &&
      Array.isArray((n as Record<string, unknown>).points)
  );
  const cardsOk = v.flashcards.every(
    (c) =>
      typeof c === "object" &&
      c !== null &&
      typeof (c as Record<string, unknown>).question === "string" &&
      typeof (c as Record<string, unknown>).answer === "string"
  );
  return notesOk && cardsOk;
}

export class GenerationError extends Error {}

/**
 * Generate structured notes + flashcards from study material.
 * `input` is capped to MAX_INPUT_CHARS and trimmed before sending.
 * Throws GenerationError with a user-friendly message on failure.
 */
export async function generateStudyResult(
  mode: GenerateMode,
  rawInput: string
): Promise<StudyResult> {
  const input = rawInput.trim().slice(0, MAX_INPUT_CHARS);
  if (input === "") {
    throw new GenerationError("No input was provided.");
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new GenerationError(
      "The server is missing ANTHROPIC_API_KEY. Add it to .env.local and restart the dev server."
    );
  }

  const client = new Anthropic({ apiKey });

  let response;
  try {
    response = await client.messages.create({
      model: GENERATION_MODEL,
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(mode, input) }],
    });
  } catch {
    throw new GenerationError(
      "Could not reach the AI service. Please try again in a moment."
    );
  }

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new GenerationError("The AI service returned an empty response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripCodeFences(textBlock.text));
  } catch {
    throw new GenerationError(
      "The AI response could not be read. Please try again."
    );
  }

  if (!isStudyResult(parsed)) {
    throw new GenerationError(
      "The AI response was not in the expected format. Please try again."
    );
  }

  return parsed;
}
