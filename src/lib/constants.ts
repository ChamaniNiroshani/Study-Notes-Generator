// Shared limits, surfaced in the UI so users know the caps.

// Max characters of study material sent to the model in one generate.
// Pasted text / extracted PDF text longer than this is trimmed first.
export const MAX_INPUT_CHARS = 16000;

// The Gemini model used for generation (server-side only).
// Free tier via Google AI Studio. Swap to "gemini-3.5-flash" if you want the
// newer model — it's just a string change here.
export const GENERATION_MODEL = "gemini-2.5-flash";
