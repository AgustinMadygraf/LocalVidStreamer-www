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

const MIN_SECONDS_TO_TRACK = 15;
const COMPLETED_PROGRESS_THRESHOLD = 0.97;

export function createMyListItem(
  video: VideoSummary,
  now: Date = new Date()
): MyListItem {
  return {
    ...video,
    addedAt: now.toISOString()
  };
}

export function createContinueWatchingItem(
  video: VideoSummary,
  positionSeconds: number,
  durationSeconds: number,
  now: Date = new Date()
): ContinueWatchingItem | null {
  const safeDuration = clampFinite(durationSeconds, 0);

  if (safeDuration === 0) {
    return null;
  }

  const safePosition = clampFinite(positionSeconds, 0, safeDuration);

  if (safePosition < MIN_SECONDS_TO_TRACK) {
    return null;
  }

  const progress = safePosition / safeDuration;

  if (progress >= COMPLETED_PROGRESS_THRESHOLD) {
    return null;
  }

  return {
    ...video,
    positionSeconds: safePosition,
    durationSeconds: safeDuration,
    progressPercent: Math.round(progress * 100),
    updatedAt: now.toISOString()
  };
}

export function sortByMostRecent<T extends { updatedAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });
}

function clampFinite(value: number, min: number, max?: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }

  const upper = typeof max === "number" ? max : Number.POSITIVE_INFINITY;
  return Math.min(Math.max(value, min), upper);
}
