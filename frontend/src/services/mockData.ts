import type { VideoCatalog, VideoSummary, WatchDetails } from "@/domain/video";
import { inferExtension } from "@/utils/time";

const SAMPLE_VIDEO_URL =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const SAMPLE_SUBTITLE_URL =
  "https://raw.githubusercontent.com/andreyvit/subtitle-tools/master/sample.srt";
const DEFAULT_THUMBNAIL = "/static/_default_thumbnail.jpg";

const MOCK_VIDEOS: VideoSummary[] = [
  createVideo("intro-to-local-streaming.mp4", "Intro to Local Streaming", "General"),
  createVideo("smart-playlists.mp4", "Smart Playlists Setup", "Playlists"),
  createVideo("subtitle-sync-tips.mp4", "Subtitle Sync Tips", "Subtitles"),
  createVideo("advanced-searching.mp4", "Advanced Searching", "Discovery"),
  createVideo("network-optimization.mp4", "Network Optimization", "Performance"),
  createVideo("backup-strategy.mp4", "Backup Strategy", "Maintenance")
];

export function getMockCatalog(): VideoCatalog {
  const categories = Array.from(new Set(MOCK_VIDEOS.map((video) => video.category)));

  return {
    selectedCategory: "all",
    categories,
    videos: MOCK_VIDEOS
  };
}

export function getMockWatch(videoId?: string): WatchDetails {
  const fallbackVideo = MOCK_VIDEOS[0];

  if (!fallbackVideo) {
    throw new Error("Mock catalog is empty.");
  }

  const selected = MOCK_VIDEOS.find((video) => video.id === videoId) ?? fallbackVideo;

  return {
    id: selected.id,
    title: selected.title,
    videoUrl: SAMPLE_VIDEO_URL,
    subtitleUrl: SAMPLE_SUBTITLE_URL,
    extension: inferExtension(selected.id),
    related: MOCK_VIDEOS.filter((video) => video.id !== selected.id).slice(0, 5)
  };
}

function createVideo(id: string, title: string, category: string): VideoSummary {
  return {
    id,
    title,
    category,
    thumbnailUrl: DEFAULT_THUMBNAIL,
    watchUrl: `/watch?v=${encodeURIComponent(id)}`
  };
}
