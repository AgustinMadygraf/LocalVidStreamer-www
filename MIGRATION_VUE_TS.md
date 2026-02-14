# Vue + TypeScript Migration Baseline

## Implemented baseline

- Build system: Vite + Vue 3 + TypeScript (`strict` mode enabled).
- State: Pinia stores (`catalogStore`, `watchStore`).
- Routing: Vue Router with `/` and `/watch`.
- Clean-lite architecture for learning:
  - feature-first structure (`features/catalog`, `features/watch`).
  - `application/ports` for contracts.
  - `application/use-cases` for orchestration.
  - `infrastructure/repositories` for HTTP adapters.
  - `infrastructure/services` for external service adapters.
  - stores depending on use-cases instead of direct gateway calls.
  - domain rules extracted to pure functions with unit tests.
  - runtime container injection (`setAppContainer`) for environment-specific wiring.
- Data layer: typed gateway with fallback strategy:
  1. `window.__GIOUTUBE_BOOTSTRAP__` or `#app-bootstrap` payload.
  2. API calls (`/api/catalog`, `/api/watch?v=<id>`).
  3. Legacy API compatibility (`/search`, `/stream?v=<id>`).
  4. Local mock data for uninterrupted frontend work.
- Testing: Vitest configured with `jsdom`.
- Build output: `static/app` (compatible with current static folder layout).

## Commands

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Typecheck: `npm run typecheck`
- Unit tests: `npm run test`
- Production build: `npm run build`

### Dev against external backend

- Frontend dev server runs on `http://localhost:5173`.
- Dev proxy forwards these paths to `http://127.0.0.1:5000` by default:
  - `/api`
  - `/search`
  - `/stream`
  - `/thumbnail`
  - `/videos`
  - `/subtitles`
- Frontend serves these local assets in dev from `frontend/public`:
  - `/static/_default_thumbnail.jpg`
  - `/favicon.ico`
- Override backend target with env var:
  - PowerShell: `$env:VITE_DEV_BACKEND_URL='http://127.0.0.1:5000'; npm run dev`
  - If your backend listens only on IPv4, avoid `localhost` in proxy target.

## Backend integration contract

If you want server-side bootstrap first (incremental migration), expose one payload:

```json
{
  "page": "home",
  "catalog": {
    "selectedCategory": "all",
    "categories": ["General", "Subtitles"],
    "videos": [
      {
        "id": "intro.mp4",
        "title": "Intro",
        "category": "General",
        "thumbnailUrl": "/static/_default_thumbnail.jpg",
        "watchUrl": "/watch?v=intro.mp4"
      }
    ]
  }
}
```

Or watch payload:

```json
{
  "page": "watch",
  "watch": {
    "id": "intro.mp4",
    "title": "Intro",
    "videoUrl": "/videos/intro.mp4",
    "subtitleUrl": "/subtitles/intro.vtt",
    "extension": "MP4",
    "related": []
  }
}
```

You can inject it either in:

- `window.__GIOUTUBE_BOOTSTRAP__`
- `<script id="app-bootstrap" type="application/json">...</script>`

## Legacy decommission (2026-02-14)

Removed from this repo:

- `index.html` (legacy Jinja home template)
- `watch.html` (legacy Jinja watch template)
- `static/styles.css` (legacy stylesheet)
- `static/js/*` (legacy browser scripts)

FastAPI cutover requirements to keep app working after deletion:

- Serve SPA assets from `static/app`.
- Route `/` and `/watch` to the Vue entrypoint (`static/app/index.html`) or equivalent SPA fallback.
- Keep API endpoints used by frontend:
  - `GET /api/catalog`
  - `GET /api/watch?v=<id>`
- Keep static fallback asset used by frontend mocks: `static/_default_thumbnail.jpg`.
