import { extractText, getDocumentProxy } from "unpdf";
import { GenerationError } from "./generate";

// Extract plain text from a PDF's bytes, server-side, using unpdf
// (no native deps; serverless-friendly). Returns the merged text of all pages.
// Throws GenerationError with a friendly message if the PDF can't be read or
// has no extractable text (e.g. a scanned, image-only PDF).
export async function extractPdfText(bytes: Uint8Array): Promise<string> {
  let text: string;
  try {
    const pdf = await getDocumentProxy(bytes);
    const result = await extractText(pdf, { mergePages: true });
    text = result.text;
  } catch (err) {
    console.error("[extractPdfText] failed to parse PDF:", err);
    throw new GenerationError(
      "That file could not be read as a PDF. Please upload a valid PDF."
    );
  }

  if (text.trim() === "") {
    throw new GenerationError(
      "No text could be extracted from this PDF. It may be a scanned image with no text layer — try a text-based PDF."
    );
  }

  return text;
}
