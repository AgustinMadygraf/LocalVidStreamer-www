import type { VideoCatalog, WatchDetails } from "@/domain/video";
import { readBootstrapData } from "@/services/bootstrap";
import { getMockCatalog, getMockWatch } from "@/services/mockData";
import { isTestMode, toErrorMessage } from "@/utils/errors";
import { inferExtension } from "@/utils/time";

const API_TIMEOUT_MS = 5000;
const CATALOG_API_URL = "/api/catalog";
const WATCH_API_URL = "/api/watch";
const LEGACY_SEARCH_URL = "/search";
const LEGACY_STREAM_URL = "/stream";
const LEGACY_SUBTITLE_URL = "/subtitles";

type ApiMode = "unknown" | "modern" | "legacy";

let apiMode: ApiMode = "unknown";
const warnedKeys = new Set<string>();
const loggedKeys = new Set<string>();

export async function loadCatalog(): Promise<VideoCatalog> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.catalog) {
    return bootstrap.catalog;
  }

  let apiError: unknown = null;

  if (apiMode !== "legacy") {
    try {
      const catalog = await fetchWithTimeout<VideoCatalog>(CATALOG_API_URL);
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
    console.error(
      "[videoGateway] Failed to load catalog from both modern and legacy APIs. Falling back to mocks.",
      {
        apiError: toErrorPayload(apiError),
        legacyError: toErrorPayload(legacyError)
      }
    );
    return getMockCatalog();
  }
}

export async function loadWatchDetails(videoId: string): Promise<WatchDetails> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.watch && (!videoId || bootstrap.watch.id === videoId)) {
    return withDerivedSubtitleUrl(bootstrap.watch);
  }

  const encodedId = encodeURIComponent(videoId);
  const url = `${WATCH_API_URL}?v=${encodedId}`;
  let apiError: unknown = null;

  if (apiMode !== "legacy") {
    try {
      const details = withDerivedSubtitleUrl(
        await fetchWithTimeout<WatchDetails>(url)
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
    console.error(
      "[videoGateway] Failed to load watch details from both modern and legacy APIs. Falling back to mocks.",
      {
        videoId,
        apiError: toErrorPayload(apiError),
        legacyError: toErrorPayload(legacyError)
      }
    );
    return getMockWatch(videoId);
  }
}

async function fetchWithTimeout<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new HttpRequestError(url, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof HttpRequestError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new TimeoutRequestError(url, API_TIMEOUT_MS);
    }

    throw new NetworkRequestError(url, toErrorMessage(error));
  } finally {
    clearTimeout(timer);
  }
}

async function loadCatalogFromLegacyApi(): Promise<VideoCatalog> {
  const payload = await fetchWithTimeout<Record<string, string>>(LEGACY_SEARCH_URL);

  const videos = Object.entries(payload).map(([id, thumbnailUrl]) =>
    createSummaryFromLegacyEntry(id, thumbnailUrl)
  );

  const categories = Array.from(new Set(videos.map((video) => video.category)));

  return {
    selectedCategory: "all",
    categories,
    videos
  };
}

async function loadWatchDetailsFromLegacyApi(videoId: string): Promise<WatchDetails> {
  const catalog = await loadCatalogFromLegacyApi();
  const normalizedVideoId = normalizeVideoId(videoId);
  const selected = catalog.videos.find((video) => video.id === normalizedVideoId) ?? {
    id: normalizedVideoId,
    title: getTitleFromVideoId(normalizedVideoId),
    category: "General",
    thumbnailUrl: "/static/_default_thumbnail.jpg",
    watchUrl: `/watch?v=${encodeURIComponent(normalizedVideoId)}`
  };
  const selectedId = normalizeVideoId(selected.id);

  const related = catalog.videos.filter((video) => video.id !== selected.id).slice(0, 5);
  const subtitleUrl = buildLegacySubtitleUrl(selectedId);
  logOnce(
    "legacy-subtitle-url",
    "[videoGateway] Legacy watch payload uses /subtitles/{videoId} for subtitle resolution."
  );

  return {
    id: selectedId,
    title: selected.title,
    videoUrl: `${LEGACY_STREAM_URL}?v=${encodeURIComponent(selectedId)}`,
    subtitleUrl,
    extension: inferExtension(selectedId),
    related
  };
}

function createSummaryFromLegacyEntry(id: string, thumbnailUrl: string) {
  const normalizedId = normalizeVideoId(id);

  return {
    id: normalizedId,
    title: getTitleFromVideoId(normalizedId),
    category: getCategoryFromVideoId(normalizedId),
    thumbnailUrl,
    watchUrl: `/watch?v=${encodeURIComponent(normalizedId)}`
  };
}

function getCategoryFromVideoId(id: string): string {
  const normalizedId = normalizeVideoId(id);
  const [firstSegment] = normalizedId.split("/");

  if (!firstSegment || firstSegment === normalizedId) {
    return "General";
  }

  return firstSegment;
}

function getTitleFromVideoId(id: string): string {
  const normalizedId = normalizeVideoId(id);
  const segments = normalizedId.split("/");
  const title = segments[segments.length - 1];

  if (!title) {
    return normalizedId;
  }

  return title;
}

function buildLegacySubtitleUrl(videoId: string): string {
  return `${LEGACY_SUBTITLE_URL}/${encodeURIComponent(normalizeVideoId(videoId))}`;
}

function normalizeVideoId(videoId: string): string {
  return videoId.replaceAll("\\", "/");
}

function withDerivedSubtitleUrl(details: WatchDetails): WatchDetails {
  const normalizedId = normalizeVideoId(details.id);
  const subtitleUrl = details.subtitleUrl?.trim();

  if (subtitleUrl || !isMkvVideo(normalizedId)) {
    return {
      ...details,
      id: normalizedId
    };
  }

  return {
    ...details,
    id: normalizedId,
    subtitleUrl: buildLegacySubtitleUrl(normalizedId)
  };
}

function isMkvVideo(videoId: string): boolean {
  return videoId.toLowerCase().endsWith(".mkv");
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

  warnOnce(
    `apiFallback:${url}`,
    `[videoGateway] ${url} failed. Falling back to legacy endpoints.`,
    toErrorPayload(error)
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

function logOnce(key: string, message: string): void {
  if (import.meta.env.MODE !== "development") {
    return;
  }

  if (loggedKeys.has(key)) {
    return;
  }

  loggedKeys.add(key);
  console.log(message);
}

function toErrorPayload(error: unknown): Record<string, unknown> | null {
  if (!error) {
    return null;
  }

  if (error instanceof HttpRequestError) {
    return {
      name: error.name,
      message: error.message,
      url: error.url,
      status: error.status
    };
  }

  if (error instanceof TimeoutRequestError) {
    return {
      name: error.name,
      message: error.message,
      url: error.url,
      timeoutMs: error.timeoutMs
    };
  }

  if (error instanceof NetworkRequestError) {
    return {
      name: error.name,
      message: error.message,
      url: error.url,
      reason: error.reason
    };
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message
    };
  }

  return {
    message: String(error)
  };
}

class HttpRequestError extends Error {
  readonly url: string;
  readonly status: number;

  constructor(url: string, status: number) {
    super(`HTTP ${status}`);
    this.name = "HttpRequestError";
    this.url = url;
    this.status = status;
  }
}

class TimeoutRequestError extends Error {
  readonly url: string;
  readonly timeoutMs: number;

  constructor(url: string, timeoutMs: number) {
    super(`Request timed out after ${timeoutMs}ms`);
    this.name = "TimeoutRequestError";
    this.url = url;
    this.timeoutMs = timeoutMs;
  }
}

class NetworkRequestError extends Error {
  readonly url: string;
  readonly reason: string;

  constructor(url: string, reason: string) {
    super(`Network error while requesting ${url}: ${reason}`);
    this.name = "NetworkRequestError";
    this.url = url;
    this.reason = reason;
  }
}

export function __resetVideoGatewayStateForTests(): void {
  apiMode = "unknown";
  warnedKeys.clear();
  loggedKeys.clear();
}
