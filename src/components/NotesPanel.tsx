import type { NoteSection } from "@/lib/types";
import { notesToMarkdown, toMarkdownFilename } from "@/lib/markdown";
import NotesActions from "./NotesActions";

type NotesPanelProps = {
  title: string;
  notes: NoteSection[];
};

// Renders each note section's heading followed by its points as a bulleted list,
// plus Copy / Download actions for the notes.
export default function NotesPanel({ title, notes }: NotesPanelProps) {
  const markdown = notesToMarkdown(title, notes);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
        {notes.length > 0 && (
          <NotesActions
            markdown={markdown}
            filename={toMarkdownFilename(title)}
          />
        )}
      </div>

      {notes.length === 0 ? (
        <p className="text-sm text-zinc-500">No notes were generated.</p>
      ) : (
        <div className="space-y-5">
          {notes.map((note, i) => (
            <section key={i}>
              <h3 className="font-medium text-zinc-900">{note.heading}</h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-700">
                {note.points.map((point, j) => (
                  <li key={j}>{point}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
