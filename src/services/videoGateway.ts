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
import { inferExtension } from "@/utils/time";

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
      const payload = await fetchJsonWithTimeout<unknown>(url, {
        timeoutMs: WATCH_API_TIMEOUT_MS
      });
      const details = withDerivedSubtitleUrl(
        normalizeWatchDetailsPayload(payload, videoId),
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

function normalizeWatchDetailsPayload(
  payload: unknown,
  requestedVideoId: string
): WatchDetails {
  const raw = toRecord(payload);
  const id = normalizeVideoId(
    readString(raw.id) ?? readString(raw.videoId) ?? requestedVideoId
  );

  const videoUrl = readString(raw.videoUrl) ?? buildLegacyVideoUrl(id);
  const title = readString(raw.title) ?? getTitleFromVideoId(id);
  const extension = (readString(raw.extension) ?? inferExtension(id)).toUpperCase();
  const subtitleUrl = readString(raw.subtitleUrl);
  const related = normalizeRelatedVideos(raw.related, raw.relatedVideos);
  const normalizedBase: WatchDetails = {
    id,
    title,
    videoUrl,
    extension,
    related
  };

  if (subtitleUrl) {
    return {
      ...normalizedBase,
      subtitleUrl
    };
  }

  return normalizedBase;
}

function normalizeRelatedVideos(
  rawRelated: unknown,
  rawRelatedVideos: unknown
): WatchDetails["related"] {
  if (Array.isArray(rawRelated)) {
    const items = rawRelated
      .map((item) => toVideoSummary(item))
      .filter((item): item is WatchDetails["related"][number] => item !== null);

    if (items.length > 0) {
      return items;
    }
  }

  const record = toRecord(rawRelatedVideos);
  const entries = Object.entries(record)
    .map(([id, thumbnailUrl]) => {
      const safeThumbnailUrl = readString(thumbnailUrl);

      if (!safeThumbnailUrl) {
        return null;
      }

      const normalizedId = normalizeVideoId(id);

      return {
        id: normalizedId,
        title: getTitleFromVideoId(normalizedId),
        category: getCategoryFromVideoId(normalizedId),
        thumbnailUrl: safeThumbnailUrl,
        watchUrl: `/watch?v=${encodeURIComponent(normalizedId)}`
      };
    })
    .filter((item): item is WatchDetails["related"][number] => item !== null);

  return entries;
}

function toVideoSummary(value: unknown): WatchDetails["related"][number] | null {
  const raw = toRecord(value);
  const id = readString(raw.id);
  const title = readString(raw.title);
  const category = readString(raw.category);
  const thumbnailUrl = readString(raw.thumbnailUrl);

  if (!id || !title || !category || !thumbnailUrl) {
    return null;
  }

  const normalizedId = normalizeVideoId(id);

  return {
    id: normalizedId,
    title,
    category,
    thumbnailUrl,
    watchUrl:
      readString(raw.watchUrl) ?? `/watch?v=${encodeURIComponent(normalizedId)}`
  };
}

function toRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    return {};
  }

  return value as Record<string, unknown>;
}

function readString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function normalizeVideoId(videoId: string): string {
  return videoId.replaceAll("\\", "/");
}

function getTitleFromVideoId(id: string): string {
  const segments = id.split("/");
  const title = segments[segments.length - 1];

  if (!title) {
    return id;
  }

  return title;
}

function getCategoryFromVideoId(id: string): string {
  const [firstSegment] = id.split("/");

  if (!firstSegment || firstSegment === id) {
    return "General";
  }

  return firstSegment;
}

function buildLegacyVideoUrl(videoId: string): string {
  return `${appConfig.api.legacyStreamUrl}?v=${encodeURIComponent(videoId)}`;
}
