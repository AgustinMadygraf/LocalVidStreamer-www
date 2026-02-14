import { appConfig } from "@/config";
import type { VideoCatalog, VideoSummary, WatchDetails } from "@/domain/video";
import { fetchJsonWithTimeout } from "@/services/videoGatewayHttp";
import { inferExtension } from "@/utils/time";

const LEGACY_SEARCH_URL = appConfig.api.legacySearchUrl;
const LEGACY_STREAM_URL = appConfig.api.legacyStreamUrl;
const LEGACY_SUBTITLE_URL = appConfig.api.legacySubtitleUrl;
const DEFAULT_THUMBNAIL = "/static/_default_thumbnail.jpg";

export async function loadCatalogFromLegacyApi(): Promise<VideoCatalog> {
  const payload = await fetchJsonWithTimeout<Record<string, string>>(LEGACY_SEARCH_URL);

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

export async function loadWatchDetailsFromLegacyApi(
  videoId: string
): Promise<WatchDetails> {
  const catalog = await loadCatalogFromLegacyApi();
  const normalizedVideoId = normalizeVideoId(videoId);
  const selected = catalog.videos.find((video) => video.id === normalizedVideoId) ?? {
    id: normalizedVideoId,
    title: getTitleFromVideoId(normalizedVideoId),
    category: "General",
    thumbnailUrl: DEFAULT_THUMBNAIL,
    watchUrl: `/watch?v=${encodeURIComponent(normalizedVideoId)}`
  };
  const selectedId = normalizeVideoId(selected.id);
  const related = catalog.videos.filter((video) => video.id !== selected.id).slice(0, 5);

  return {
    id: selectedId,
    title: selected.title,
    videoUrl: `${LEGACY_STREAM_URL}?v=${encodeURIComponent(selectedId)}`,
    subtitleUrl: buildLegacySubtitleUrl(selectedId),
    extension: inferExtension(selectedId),
    related
  };
}

function createSummaryFromLegacyEntry(id: string, thumbnailUrl: string): VideoSummary {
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

export function withDerivedSubtitleUrl(
  details: WatchDetails,
  fallbackVideoId?: string
): WatchDetails {
  const normalizedId = resolveWatchId(details.id, fallbackVideoId);
  const videoUrl = sanitizeMediaUrl(details.videoUrl);
  const subtitleUrl = sanitizeOptionalMediaUrl(details.subtitleUrl);
  const normalizedBase = {
    ...details,
    id: normalizedId,
    videoUrl
  };

  if (subtitleUrl || !isMkvVideo(normalizedId)) {
    if (subtitleUrl) {
      return {
        ...normalizedBase,
        subtitleUrl
      };
    }

    return normalizedBase;
  }

  return {
    ...normalizedBase,
    subtitleUrl: buildLegacySubtitleUrl(normalizedId)
  };
}

function resolveWatchId(primaryId: unknown, fallbackId?: unknown): string {
  const primary = normalizeVideoId(primaryId);

  if (primary) {
    return primary;
  }

  return normalizeVideoId(fallbackId);
}

function normalizeVideoId(videoId: unknown): string {
  if (typeof videoId !== "string") {
    return "";
  }

  return videoId.replaceAll("\\", "/").trim();
}

function isMkvVideo(videoId: string): boolean {
  return videoId.toLowerCase().endsWith(".mkv");
}

function sanitizeMediaUrl(url: string): string {
  return url.replaceAll("#", "%23");
}

function sanitizeOptionalMediaUrl(url?: string): string | undefined {
  if (typeof url !== "string") {
    return undefined;
  }

  const trimmed = url.trim();

  if (!trimmed) {
    return undefined;
  }

  return sanitizeMediaUrl(trimmed);
}
