import { GoogleGenAI, ApiError } from "@google/genai";
import type { StudyResult } from "./types";
import { GENERATION_MODEL, MAX_INPUT_CHARS } from "./constants";

// One shared generation pipeline used by both the paste-text/topic route and
// (Phase 4) the PDF path. Builds a strict JSON prompt, calls the Gemini API
// once, and parses the response defensively.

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
Produce enough sections and flashcards to cover the material well: a few for short
input, more for a long lecture (each note section has 2-5 concise bullet points).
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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GenerationError(
      "The server is missing GEMINI_API_KEY. Add it to .env.local and restart the dev server."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  let text: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: buildUserPrompt(mode, input),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        // Ask Gemini to return raw JSON (no code fences).
        responseMimeType: "application/json",
        maxOutputTokens: 8000,
        temperature: 0.4,
      },
    });
    text = response.text;
  } catch (err) {
    // Log the real cause server-side (never sent to the client).
    console.error("[generate] Gemini API call failed:", err);

    if (err instanceof ApiError) {
      // Gemini returns 400 with "API key not valid" for a bad key.
      if (err.status === 400 || err.status === 403) {
        throw new GenerationError(
          "The GEMINI_API_KEY was rejected (invalid or missing permissions). Check the key in .env.local and restart the dev server."
        );
      }
      if (err.status === 429) {
        throw new GenerationError(
          "Free-tier rate limit reached. Please wait a minute and try again."
        );
      }
      throw new GenerationError(
        `The AI service returned an error (${err.status ?? "network"}). Please try again.`
      );
    }
    throw new GenerationError(
      "Could not reach the AI service. Please try again in a moment."
    );
  }

  if (!text || text.trim() === "") {
    throw new GenerationError("The AI service returned an empty response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripCodeFences(text));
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

  if (parsed.notes.length === 0 && parsed.flashcards.length === 0) {
    throw new GenerationError(
      "Couldn't generate notes from this input. Try adding more detail or different material."
    );
  }

  return parsed;
}
