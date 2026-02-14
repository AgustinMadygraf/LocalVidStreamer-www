import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import {
  DEFAULT_CHANNEL_ID,
  useWatchEngagementStore
} from "@/features/watch/watchEngagementStore";

describe("watchEngagementStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    window.localStorage.clear();
  });

  it("toggles like state per video and persists it", () => {
    const store = useWatchEngagementStore();

    expect(store.isVideoLiked("demo.mp4")).toBe(false);

    store.toggleVideoLike("demo.mp4");
    expect(store.isVideoLiked("demo.mp4")).toBe(true);

    setActivePinia(createPinia());
    const restoredStore = useWatchEngagementStore();
    expect(restoredStore.isVideoLiked("demo.mp4")).toBe(true);
  });

  it("increments share count per video", () => {
    const store = useWatchEngagementStore();

    expect(store.getShareCount("demo.mp4")).toBe(0);
    expect(store.recordShare("demo.mp4")).toBe(1);
    expect(store.recordShare("demo.mp4")).toBe(2);
    expect(store.getShareCount("demo.mp4")).toBe(2);
  });

  it("toggles subscription status and persists it", () => {
    const store = useWatchEngagementStore();

    expect(store.isChannelSubscribed(DEFAULT_CHANNEL_ID)).toBe(false);
    store.toggleChannelSubscription(DEFAULT_CHANNEL_ID);
    expect(store.isChannelSubscribed(DEFAULT_CHANNEL_ID)).toBe(true);

    setActivePinia(createPinia());
    const restoredStore = useWatchEngagementStore();
    expect(restoredStore.isChannelSubscribed(DEFAULT_CHANNEL_ID)).toBe(true);
  });
});
