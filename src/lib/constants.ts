// Shared limits, surfaced in the UI so users know the caps.

// Max characters of study material sent to the model in one generate.
// Pasted text / extracted PDF text longer than this is trimmed first.
export const MAX_INPUT_CHARS = 16000;

// The Anthropic model used for generation (server-side only).
export const GENERATION_MODEL = "claude-sonnet-4-6";
