// Shared limits, surfaced in the UI so users know the caps.

// Max characters of study material sent to the model in one generate.
// Pasted text / extracted PDF text longer than this is trimmed first.
// ~200k chars is roughly 50k tokens — well within Gemini 2.5 Flash's large
// context window, and enough for a long (50+ page) lecture. The cap mainly
// guards against extreme inputs (free-tier rate limits and latency).
export const MAX_INPUT_CHARS = 200000;

// Max size of an uploaded PDF (10 MB). Larger files are rejected.
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

// The Gemini model used for generation (server-side only).
// Free tier via Google AI Studio. Swap to "gemini-3.5-flash" if you want the
// newer model — it's just a string change here.
export const GENERATION_MODEL = "gemini-2.5-flash";
