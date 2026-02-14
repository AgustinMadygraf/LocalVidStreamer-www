const STORAGE_KEY = "localvidstreamer.watch_engagement.v1";

export interface WatchEngagementSnapshot {
  likedVideoIds: string[];
  subscribedChannelIds: string[];
  sharedCountByVideoId: Record<string, number>;
}

export function readWatchEngagementSnapshot(): WatchEngagementSnapshot {
  if (typeof window === "undefined") {
    return createEmptySnapshot();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return createEmptySnapshot();
    }

    const parsed = JSON.parse(raw) as unknown;

    if (!isObject(parsed)) {
      return createEmptySnapshot();
    }

    return {
      likedVideoIds: sanitizeStringList(parsed.likedVideoIds),
      subscribedChannelIds: sanitizeStringList(parsed.subscribedChannelIds),
      sharedCountByVideoId: sanitizeCountMap(parsed.sharedCountByVideoId)
    };
  } catch (error) {
    console.warn("[watchEngagement] Failed to read snapshot.", error);
    return createEmptySnapshot();
  }
}

export function writeWatchEngagementSnapshot(
  snapshot: WatchEngagementSnapshot
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.error("[watchEngagement] Failed to write snapshot.", error);
  }
}

function createEmptySnapshot(): WatchEngagementSnapshot {
  return {
    likedVideoIds: [],
    subscribedChannelIds: [],
    sharedCountByVideoId: {}
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function sanitizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function sanitizeCountMap(value: unknown): Record<string, number> {
  if (!isObject(value)) {
    return {};
  }

  const nextMap: Record<string, number> = {};

  Object.entries(value).forEach(([key, rawCount]) => {
    const normalizedKey = key.trim();

    if (!normalizedKey) {
      return;
    }

    if (typeof rawCount !== "number" || !Number.isFinite(rawCount)) {
      return;
    }

    const count = Math.max(0, Math.floor(rawCount));

    if (count > 0) {
      nextMap[normalizedKey] = count;
    }
  });

  return nextMap;
}
