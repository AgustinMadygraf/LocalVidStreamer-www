/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CATALOG_API_URL?: string;
  readonly VITE_WATCH_API_URL?: string;
  readonly VITE_LEGACY_SEARCH_URL?: string;
  readonly VITE_LEGACY_STREAM_URL?: string;
  readonly VITE_LEGACY_SUBTITLE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_WATCH_API_TIMEOUT_MS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
