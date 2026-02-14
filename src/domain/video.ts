export type PageType = "home" | "watch";

export interface VideoSummary {
  id: string;
  title: string;
  category: string;
  thumbnailUrl: string;
  watchUrl: string;
  durationLabel?: string;
}

export interface VideoCatalog {
  selectedCategory: string;
  categories: string[];
  videos: VideoSummary[];
}

export interface WatchDetails {
  id: string;
  title: string;
  videoUrl: string;
  subtitleUrl?: string;
  extension: string;
  related: VideoSummary[];
}

export interface AppBootstrapData {
  page: PageType;
  catalog?: VideoCatalog;
  watch?: WatchDetails;
}
