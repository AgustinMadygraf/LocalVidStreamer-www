import type { VideoCatalog, WatchDetails } from "@/domain/video";
import { readBootstrapData } from "@/services/bootstrap";
import { getMockCatalog, getMockWatch } from "@/services/mockData";
import { inferExtension } from "@/utils/time";

const API_TIMEOUT_MS = 5000;
const CATALOG_API_URL = "/api/catalog";
const WATCH_API_URL = "/api/watch";
const LEGACY_SEARCH_URL = "/search";
const LEGACY_STREAM_URL = "/stream";

export async function loadCatalog(): Promise<VideoCatalog> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.catalog) {
    return bootstrap.catalog;
  }

  try {
    return await fetchWithTimeout<VideoCatalog>(CATALOG_API_URL);
  } catch {
    try {
      return await loadCatalogFromLegacyApi();
    } catch {
      return getMockCatalog();
    }
  }
}

export async function loadWatchDetails(videoId: string): Promise<WatchDetails> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.watch && (!videoId || bootstrap.watch.id === videoId)) {
    return bootstrap.watch;
  }

  const encodedId = encodeURIComponent(videoId);
  const url = `${WATCH_API_URL}?v=${encodedId}`;

  try {
    return await fetchWithTimeout<WatchDetails>(url);
  } catch {
    try {
      return await loadWatchDetailsFromLegacyApi(videoId);
    } catch {
      return getMockWatch(videoId);
    }
  }
}

async function fetchWithTimeout<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return (await response.json()) as T;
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
  const selected = catalog.videos.find((video) => video.id === videoId) ?? {
    id: videoId,
    title: getTitleFromVideoId(videoId),
    category: "General",
    thumbnailUrl: "/static/_default_thumbnail.jpg",
    watchUrl: `/watch?v=${encodeURIComponent(videoId)}`
  };

  const related = catalog.videos.filter((video) => video.id !== selected.id).slice(0, 5);

  return {
    id: selected.id,
    title: selected.title,
    videoUrl: `${LEGACY_STREAM_URL}?v=${encodeURIComponent(selected.id)}`,
    extension: inferExtension(selected.id),
    related
  };
}

function createSummaryFromLegacyEntry(id: string, thumbnailUrl: string) {
  const normalizedId = id.replaceAll("\\", "/");

  return {
    id: normalizedId,
    title: getTitleFromVideoId(normalizedId),
    category: getCategoryFromVideoId(normalizedId),
    thumbnailUrl,
    watchUrl: `/watch?v=${encodeURIComponent(normalizedId)}`
  };
}

function getCategoryFromVideoId(id: string): string {
  const [firstSegment] = id.split("/");

  if (!firstSegment || firstSegment === id) {
    return "General";
  }

  return firstSegment;
}

function getTitleFromVideoId(id: string): string {
  const normalizedId = id.replaceAll("\\", "/");
  const segments = normalizedId.split("/");
  const title = segments[segments.length - 1];

  if (!title) {
    return normalizedId;
  }

  return title;
}
