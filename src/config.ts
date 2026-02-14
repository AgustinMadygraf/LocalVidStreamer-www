interface ApiConfig {
  catalogUrl: string;
  watchUrl: string;
  legacySearchUrl: string;
  legacyStreamUrl: string;
  legacySubtitleUrl: string;
  requestTimeoutMs: number;
  watchRequestTimeoutMs: number;
}

interface AppConfig {
  api: ApiConfig;
}

const DEFAULT_CONFIG: AppConfig = {
  api: {
    catalogUrl: "/api/catalog",
    watchUrl: "/api/watch",
    legacySearchUrl: "/search",
    legacyStreamUrl: "/stream",
    legacySubtitleUrl: "/subtitles",
    requestTimeoutMs: 5000,
    watchRequestTimeoutMs: 15000
  }
};

export const appConfig: AppConfig = Object.freeze({
  api: {
    catalogUrl: readStringEnv("VITE_CATALOG_API_URL", DEFAULT_CONFIG.api.catalogUrl),
    watchUrl: readStringEnv("VITE_WATCH_API_URL", DEFAULT_CONFIG.api.watchUrl),
    legacySearchUrl: readStringEnv(
      "VITE_LEGACY_SEARCH_URL",
      DEFAULT_CONFIG.api.legacySearchUrl
    ),
    legacyStreamUrl: readStringEnv(
      "VITE_LEGACY_STREAM_URL",
      DEFAULT_CONFIG.api.legacyStreamUrl
    ),
    legacySubtitleUrl: readStringEnv(
      "VITE_LEGACY_SUBTITLE_URL",
      DEFAULT_CONFIG.api.legacySubtitleUrl
    ),
    requestTimeoutMs: readNumberEnv(
      "VITE_API_TIMEOUT_MS",
      DEFAULT_CONFIG.api.requestTimeoutMs
    ),
    watchRequestTimeoutMs: readNumberEnv(
      "VITE_WATCH_API_TIMEOUT_MS",
      DEFAULT_CONFIG.api.watchRequestTimeoutMs
    )
  }
});

function readStringEnv(key: string, fallback: string): string {
  const rawValue = import.meta.env[key];

  if (typeof rawValue !== "string") {
    return fallback;
  }

  const value = rawValue.trim();
  return value.length > 0 ? value : fallback;
}

function readNumberEnv(key: string, fallback: number): number {
  const rawValue = import.meta.env[key];

  if (typeof rawValue !== "string") {
    return fallback;
  }

  const parsed = Number.parseInt(rawValue, 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}
