# LocalVidStreamer WWW

Frontend web app for local video streaming, built with Vue 3 + TypeScript.

## Product direction (confirmed on 2026-02-14)
- Target UX: close replica of YouTube.
- Default visual theme: light (YouTube-like).
- Watch page: main player with recommended videos at right on desktop and below on mobile.
- Social actions: use mock actions (`Like`, `Share`, `Subscribe`) until backend APIs exist.

## Pending product decisions
- Home strategy: single vertical feed vs category rails.
- Navigation scope: full expandable sidebar vs minimal local navigation.

## Tech stack
- Vue 3 (`<script setup>`)
- TypeScript (`strict`)
- Pinia
- Vue Router
- Vite
- Vitest
- Bootstrap 5 (utility and components)

## Local development
```bash
npm install
npm run dev
```

## Environment configuration
`.env` is optional. If a variable is missing (or `.env` does not exist), the app uses defaults defined in config files.
Reference template: `/.env.example`.

Frontend runtime defaults (`src/config.ts`):
- `VITE_CATALOG_API_URL` -> `/api/catalog`
- `VITE_WATCH_API_URL` -> `/api/watch`
- `VITE_LEGACY_SEARCH_URL` -> `/search`
- `VITE_LEGACY_STREAM_URL` -> `/stream`
- `VITE_LEGACY_SUBTITLE_URL` -> `/subtitles`
- `VITE_API_TIMEOUT_MS` -> `5000`
- `VITE_WATCH_API_TIMEOUT_MS` -> `15000`

Dev server proxy default (`vite.config.ts`):
- `VITE_DEV_BACKEND_URL` -> `http://192.168.0.118:5000`

## Validation commands
```bash
npm run typecheck
npm run test
npm run build
```

## Architecture guardrails
- Keep dependencies flowing inward:
  - `domain` -> no framework/UI concerns
  - `application` -> use-cases + ports
  - `infrastructure/services` -> adapters and external IO
  - `features/components` -> UI and interaction
- Do not import from `features/*` inside `application/*` or `domain/*`.
- Favor explicit domain types in `src/domain/*` for shared contracts.

## Project docs
- Backlog and audit: `docs/todo.md`
- Migration notes: `MIGRATION_VUE_TS.md`
