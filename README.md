# AI Study-Notes Generator

Turn study material into structured notes and Q&A flashcards. Paste lecture text,
type a topic, or upload a lecture **PDF**, and the app uses an LLM to generate:

1. **Structured notes** — headings with bulleted key points.
2. **Q&A flashcards** — a click-to-reveal deck with previous/next navigation.

Notes can be copied or downloaded as Markdown.

## Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS**
- **`unpdf`** for server-side PDF text extraction (no native deps; serverless-friendly)
- **Google Gemini** via the `@google/genai` SDK (model: `gemini-2.5-flash`)
- Hosting target: **Vercel**

> The Gemini API has a free tier through [Google AI Studio](https://aistudio.google.com),
> which is what this project uses. The API key is read **server-side only** — it is
> never exposed to the browser.

## How it works

The browser sends input to a single server route (`src/app/api/generate/route.ts`),
which makes **one** Gemini call and returns JSON in this exact shape:

```json
{
  "title": "string",
  "notes": [{ "heading": "string", "points": ["string"] }],
  "flashcards": [{ "question": "string", "answer": "string" }]
}
```

PDF uploads are extracted to text server-side and fed into the **same** generation
step as pasted text.

## Run locally

Requires **Node.js 18+** and **pnpm**.

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)
   and create a file named `.env.local` in the project root:

   ```bash
   GEMINI_API_KEY=your-key-here
   ```

   `.env.local` is gitignored, so your key is never committed.

3. Start the dev server:

   ```bash
   pnpm dev
   ```

4. Open <http://localhost:3000>.

## Limits

- Up to ~200,000 characters of text per generation (longer input is trimmed).
- PDF uploads up to 10 MB; scanned/image-only PDFs (no text layer) are detected
  and reported.
- The Gemini free tier has per-minute request limits — if you hit one, wait a
  moment and try again.

## Deploy to Vercel

1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com), **Add New → Project** and import the repo.
3. Under **Environment Variables**, add `GEMINI_API_KEY` with your key.
4. Deploy. Vercel auto-detects Next.js — no extra configuration needed.

## Scripts

| Command       | Description                  |
| ------------- | ---------------------------- |
| `pnpm dev`    | Start the dev server         |
| `pnpm build`  | Production build             |
| `pnpm start`  | Run the production build     |
| `pnpm lint`   | Lint with ESLint             |
