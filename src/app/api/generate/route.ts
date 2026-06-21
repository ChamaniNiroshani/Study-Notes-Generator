import { NextResponse } from "next/server";
import { generateStudyResult, GenerationError } from "@/lib/generate";
import { extractPdfText } from "@/lib/pdf";
import { MAX_INPUT_CHARS, MAX_PDF_BYTES } from "@/lib/constants";

// POST /api/generate
// Two request shapes share one generation pipeline:
//   - application/json:        { mode: "text" | "topic", input: string }
//   - multipart/form-data:     file=<PDF>  (the "Upload PDF" tab)
// Both return the StudyResult JSON. The PDF path also includes `truncated: true`
// when the extracted text was longer than the cap.
export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("multipart/form-data")) {
      return await handlePdf(request);
    }
    return await handleJson(request);
  } catch (err) {
    if (err instanceof GenerationError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    return NextResponse.json(
      { error: "Something went wrong while generating." },
      { status: 500 }
    );
  }
}

async function handleJson(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const { mode, input } = (body ?? {}) as { mode?: unknown; input?: unknown };

  if (mode !== "text" && mode !== "topic") {
    return NextResponse.json(
      { error: "Mode must be 'text' or 'topic'." },
      { status: 400 }
    );
  }
  if (typeof input !== "string" || input.trim() === "") {
    return NextResponse.json(
      { error: "Please provide some input." },
      { status: 400 }
    );
  }

  const result = await generateStudyResult(mode, input);
  return NextResponse.json(result);
}

async function handlePdf(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Could not read the uploaded file." },
      { status: 400 }
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No PDF file was uploaded." },
      { status: 400 }
    );
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return NextResponse.json(
      { error: "Only PDF files are accepted." },
      { status: 400 }
    );
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "The PDF is empty." }, { status: 400 });
  }
  if (file.size > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: "That PDF is too large (max 10 MB)." },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extracted = await extractPdfText(bytes);
  const truncated = extracted.length > MAX_INPUT_CHARS;

  const result = await generateStudyResult("text", extracted);
  return NextResponse.json({ ...result, truncated });
}
