# Neon Composer 🎹

A sci-fi themed **AI music generation console**. Type a prompt (or lyrics), pick a
style, and the app generates a track, cover art, and lyrics via the
[MiniMax](https://platform.minimaxi.com) music API — then plays it back in a built-in
neon-styled library.

![Neon Composer UI](design/neon-composer-ui.png)

## Highlights

- **End-to-end generation pipeline** — prompt → lyrics → music → cover art, each as a
  separate service with its own error handling and provider key.
- **Async job + history** — every generation is persisted (SQLite) and replayable from
  a searchable library, so nothing is lost between sessions.
- **Local-first audio** — generated `.mp3` files and metadata live on disk; the
  frontend streams from the backend with full playback controls.
- **Clean front/back split** — React + Vite UI talks to a small Hono (Bun) API over a
  typed route surface.

| Library view | Dark theme |
|---|---|
| ![Library](design/neon-composer-library.png) | ![Dark UI](design/neon-composer-ui-dark.png) |

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Hono on Bun, SQLite via `bun:sqlite` |
| AI | MiniMax music / lyrics / cover generation API |
| Tests | Bun test (unit + integration + Playwright e2e) |

## Architecture

```
frontend/          React + Vite + Tailwind
  src/components/  App, GenerationPanel, MusicLibrary, PlaybackControls, …
  src/context/     Audio playback state

backend/           Hono API server (Bun)
  src/api/         Route handlers (generate, music, lyrics, history)
  src/services/    MusicService, CoverService, LyricsService (MiniMax calls)
  src/db/          SQLite tables (music, history)
  data/            Generated .mp3 files + SQLite DB (gitignored)
```

## Run locally

```bash
# Backend
cd backend
cp .env.example .env          # add your MINIMAX_API_KEY
bun install
bun run dev                   # http://localhost:3000

# Frontend (separate terminal)
cd frontend
bun install
bun run dev                   # http://localhost:5173
```

The MiniMax key can also be supplied per-request via the `X-API-Key` header instead
of `.env`.

## Tests

```bash
cd backend
bun test                      # all
bun test:unit                 # unit only
bun test:e2e                  # Playwright e2e
```

## Notes

- Generated audio and the SQLite DB under `backend/data/` are gitignored — the repo
  ships the code, not the media.
- No API keys are committed; `.env` is ignored and `.env.example` documents what's needed.
