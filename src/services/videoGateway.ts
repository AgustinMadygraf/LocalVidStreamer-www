import { appConfig } from "@/config";
import type { VideoCatalog, WatchDetails } from "@/domain/video";
import { readBootstrapData } from "@/services/bootstrap";
import {
  resolveCatalogFailure,
  resolveWatchFailure
} from "@/services/videoGatewayFallback";
import {
  loadCatalogFromLegacyApi,
  loadWatchDetailsFromLegacyApi,
  withDerivedSubtitleUrl
} from "@/services/videoGatewayLegacy";
import {
  fetchJsonWithTimeout,
  HttpRequestError,
  toHttpErrorPayload
} from "@/services/videoGatewayHttp";
import { isTestMode } from "@/utils/errors";

const CATALOG_API_URL = appConfig.api.catalogUrl;
const WATCH_API_URL = appConfig.api.watchUrl;
const WATCH_API_TIMEOUT_MS = appConfig.api.watchRequestTimeoutMs;

type ApiMode = "unknown" | "modern" | "legacy";

let apiMode: ApiMode = "unknown";
const warnedKeys = new Set<string>();

export async function loadCatalog(): Promise<VideoCatalog> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.catalog) {
    return bootstrap.catalog;
  }

  let apiError: unknown = null;

  if (apiMode !== "legacy") {
    try {
      const catalog = await fetchJsonWithTimeout<VideoCatalog>(CATALOG_API_URL);
      apiMode = "modern";
      return catalog;
    } catch (error) {
      apiError = error;
      handleApiFailure(CATALOG_API_URL, error);
    }
  }

  try {
    const catalog = await loadCatalogFromLegacyApi();

    if (apiMode !== "modern") {
      apiMode = "legacy";
    }

    return catalog;
  } catch (legacyError) {
    return resolveCatalogFailure({
      apiError,
      legacyError
    });
  }
}

export async function loadWatchDetails(videoId: string): Promise<WatchDetails> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.watch && (!videoId || bootstrap.watch.id === videoId)) {
    return withDerivedSubtitleUrl(bootstrap.watch, videoId);
  }

  const encodedId = encodeURIComponent(videoId);
  const url = `${WATCH_API_URL}?v=${encodedId}`;
  let apiError: unknown = null;

  if (apiMode !== "legacy") {
    try {
      const details = withDerivedSubtitleUrl(
        await fetchJsonWithTimeout<WatchDetails>(url, {
          timeoutMs: WATCH_API_TIMEOUT_MS
        }),
        videoId
      );
      apiMode = "modern";
      return details;
    } catch (error) {
      apiError = error;
      handleApiFailure(url, error);
    }
  }

  try {
    const details = await loadWatchDetailsFromLegacyApi(videoId);

    if (apiMode !== "modern") {
      apiMode = "legacy";
    }

    return details;
  } catch (legacyError) {
    return resolveWatchFailure(videoId, {
      apiError,
      legacyError
    });
  }
}

function handleApiFailure(url: string, error: unknown): void {
  if (error instanceof HttpRequestError && error.status === 404) {
    apiMode = "legacy";
    warnOnce(
      `api404:${url}`,
      `[videoGateway] ${url} returned 404. Switching to legacy endpoints.`
    );
    return;
  }

  if (isWatchRequest(url) && isTimeoutError(error)) {
    apiMode = "legacy";
    warnOnce(
      "apiWatchTimeout:legacy",
      `[videoGateway] ${url} timed out. Switching to legacy watch endpoints for this session.`,
      toHttpErrorPayload(error)
    );
    return;
  }

  warnOnce(
    `apiFallback:${url}`,
    `[videoGateway] ${url} failed. Falling back to legacy endpoints.`,
    toHttpErrorPayload(error)
  );
}

function warnOnce(key: string, message: string, detail?: unknown): void {
  if (isTestMode()) {
    return;
  }

  if (warnedKeys.has(key)) {
    return;
  }

  warnedKeys.add(key);

  if (typeof detail === "undefined") {
    console.warn(message);
    return;
  }

  console.warn(message, detail);
}

export function __resetVideoGatewayStateForTests(): void {
  apiMode = "unknown";
  warnedKeys.clear();
}

function isTimeoutError(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutRequestError";
}

function isWatchRequest(url: string): boolean {
  return url.startsWith(`${WATCH_API_URL}?`) || url === WATCH_API_URL;
}
