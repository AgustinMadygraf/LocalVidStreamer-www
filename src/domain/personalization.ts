import type { VideoSummary } from "@/domain/video";

export interface MyListItem extends VideoSummary {
  addedAt: string;
}

export interface ContinueWatchingItem extends VideoSummary {
  positionSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  updatedAt: string;
}

export interface PersonalizationSnapshot {
  myList: MyListItem[];
  continueWatching: ContinueWatchingItem[];
}
