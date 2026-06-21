import { NextResponse } from "next/server";
import { generateStudyResult, GenerationError } from "@/lib/generate";

// POST /api/generate
// Body: { mode: "text" | "topic", input: string }
// Returns the StudyResult JSON, or { error } with an appropriate status.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const { mode, input } = (body ?? {}) as {
    mode?: unknown;
    input?: unknown;
  };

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

  try {
    const result = await generateStudyResult(mode, input);
    return NextResponse.json(result);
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
