import type { VideoCatalog, WatchDetails } from "@/domain/video";
import { readBootstrapData } from "@/services/bootstrap";
import { getMockCatalog, getMockWatch } from "@/services/mockData";

const API_TIMEOUT_MS = 5000;
const CATALOG_API_URL = "/api/catalog";
const WATCH_API_URL = "/api/watch";

export async function loadCatalog(): Promise<VideoCatalog> {
  const bootstrap = readBootstrapData();

  if (bootstrap?.catalog) {
    return bootstrap.catalog;
  }

  try {
    return await fetchWithTimeout<VideoCatalog>(CATALOG_API_URL);
  } catch {
    return getMockCatalog();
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
    return getMockWatch(videoId);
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
