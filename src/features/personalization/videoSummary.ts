import type { VideoSummary, WatchDetails } from "@/domain/video";

const DEFAULT_THUMBNAIL = "/static/_default_thumbnail.jpg";

export function createSummaryFromWatchDetails(details: WatchDetails): VideoSummary {
  return {
    id: details.id,
    title: details.title,
    category: inferCategory(details.id),
    thumbnailUrl: DEFAULT_THUMBNAIL,
    watchUrl: `/watch?v=${encodeURIComponent(details.id)}`
  };
}

function inferCategory(videoId: string): string {
  const normalized = videoId.replaceAll("\\", "/");
  const [firstSegment] = normalized.split("/");

  if (!firstSegment || firstSegment === normalized) {
    return "General";
  }

  return firstSegment;
}
