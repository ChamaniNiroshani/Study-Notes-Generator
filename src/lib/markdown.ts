import type { NoteSection } from "./types";

// Render the notes (title + sections) as clean Markdown for copy / download.
export function notesToMarkdown(title: string, notes: NoteSection[]): string {
  const lines: string[] = [`# ${title}`, ""];
  for (const section of notes) {
    lines.push(`## ${section.heading}`);
    for (const point of section.points) {
      lines.push(`- ${point}`);
    }
    lines.push("");
  }
  return lines.join("\n").trimEnd() + "\n";
}

// Turn a title into a safe .md filename, e.g. "Photosynthesis — Overview"
// -> "photosynthesis-overview.md".
export function toMarkdownFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${slug || "study-notes"}.md`;
}
