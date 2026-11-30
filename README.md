# video-analyser-

Téléversez une vidéo, obtenez une transcription et un résumé.
Upload a video → audio extraction → transcription → summary.

## Stack

- **Next.js 16** (App Router, route handlers) + TypeScript strict
- **styled-components** (SSR registry) — UI in French, all strings in `lib/i18n/fr.ts`
- **ffmpeg-static** for audio extraction (no global ffmpeg needed)
- **Hugging Face** Inference (Whisper + BART, free models) or **OpenAI** — optional, honest fallbacks ship by default
- **Zod** for every stored record (`lib/validation/`), **Vitest** for tests

## Getting started

```bash
npm install
npm run dev   # http://localhost:3000
```

With **zero configuration** the app runs in demo mode: the mock transcription
returns a clearly-labelled sample and the summary uses a real, offline
extractive algorithm. Set `HF_TOKEN` (free, see `.env.example`) for real
analysis via Hugging Face — providers switch automatically, or pin them via
`TRANSCRIPTION_PROVIDER` / `SUMMARY_PROVIDER` / `AI_PROVIDER`
(`hf` | `openai` | `mock`/`extractive`). Auto-selection order: HF → OpenAI →
built-ins.

## How it works

1. `POST /api/videos` validates (extension + MIME, no size limit) and streams
   the file to `data/uploads/`, then creates a job record.
2. `lib/pipeline.ts` drives the job: `uploaded → extracting → transcribing →
   summarizing → done` (or `failed` with a machine-readable error code).
3. The job page polls `GET /api/jobs/[id]` and renders the transcript
   (timestamped segments) and summary.

## Verify

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## Environment variables

See `.env.example`. All secrets are server-side only.

## Known limitations (MVP)

- Jobs run **in-process** (fire-and-forget on the long-running Node server).
  On serverless deployments, move the pipeline to a queue + worker.
- Storage is the **local filesystem** (`DATA_DIR`) — swap `lib/storage.ts` /
  `lib/db.ts` for object storage + a real DB for production.
- No authentication — add auth before exposing beyond local/trusted use.
- Whisper API limits audio to ~25 MB; very large uploads will fail at the
  transcribe stage.
- HF routed inference depends on your account's free quota/credits — cold
  models get one bounded 503 retry, then the job fails honestly.

## Tests

`npm test` — unit + route-handler + component tests. `lib/media.test.ts`
generates a tiny real video via ffmpeg-static, so extraction is tested
end-to-end without fixtures.
