# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Neon Composer — a sci-fi themed music generation console using MiniMax's music generation API. Split into frontend (React + Vite) and backend (Hono + Bun) directories.

## Architecture

```
frontend/          React + Vite + Tailwind CSS
  src/components/  UI components (App, GenerationPanel, MusicLibrary, PlaybackControls, etc.)
  src/context/     Audio context for playback state

backend/           Hono API server (Bun runtime)
  src/api/         Route handlers (generate, music, lyrics, history)
  src/services/    Business logic (MusicService, CoverService, LyricsService)
  src/db/          SQLite via bun:sqlite (music table, history table)
  tests/           Unit, integration, and e2e tests
  data/            Generated audio files (.mp3) and SQLite database
```

## Commands

### Frontend
```bash
cd frontend && bun install
bun run dev      # Start Vite dev server (port 5173)
bun run build    # Production build to dist/
```

### Backend
```bash
cd backend && bun install
bun run dev      # Start server (port 3000)
bun test         # Run all tests
bun test:unit    # Unit tests only
bun test:integration  # Integration tests only
bun test:e2e                  # Playwright e2e tests
bun test tests/unit/lyrics.test.ts  # Run single test file
```

## API Routes

| Endpoint | Description |
|----------|-------------|
| `POST /api/generate` | Generate music via MiniMax API |
| `GET /api/music` | List all saved tracks |
| `DELETE /api/music/:id` | Delete a track |
| `GET /api/music/:id/stream` | Stream audio file |
| `POST /api/lyrics` | Generate lyrics |
| `GET /api/history` | List generation history |
| `GET /tracks/:filename` | Serve generated audio files |

## Key Implementation Details

- **API Key handling**: Frontend stores MiniMax API key in `localStorage`, sends via `X-API-Key` header
- **Audio storage**: Generated MP3s saved to `backend/data/tracks/{id}.mp3`, served at `/tracks/{filename}`
- **Database**: `bun:sqlite` at `backend/data/music.db` — music table (tracks) and history table (generation logs)
- **MiniMax integration**: `MusicService` calls `https://api.minimaxaxi.com/v1/music_generation` with model `music-2.6`

## Environment

Backend requires `MINIMAX_API_KEY` in `backend/.env` (already configured).

## Database Schema

```sql
music(id, title, description, lyrics, style_tags, file_path, duration, model, params, cover_feature_id, created_at)
history(id, model, description, lyrics, params, music_id, cover_feature_id, created_at)
```

## Testing

Backend uses Vitest with three test types:
- **Unit** (`tests/unit/`) — Service logic tests with mocked dependencies
- **Integration** (`tests/integration/`) — API endpoint tests against real database
- **E2E** (`tests/e2e/`) — Playwright tests for full user flows
