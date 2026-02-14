import { ref } from "vue";
import { defineStore } from "pinia";
import {
  readWatchEngagementSnapshot,
  writeWatchEngagementSnapshot
} from "@/features/watch/watchEngagementStorage";

export const DEFAULT_CHANNEL_ID = "gioutube-local";

export const useWatchEngagementStore = defineStore("watchEngagement", () => {
  const hydrated = ref(false);
  const likedVideoIds = ref<string[]>([]);
  const subscribedChannelIds = ref<string[]>([]);
  const sharedCountByVideoId = ref<Record<string, number>>({});

  function hydrate(): void {
    if (hydrated.value) {
      return;
    }

    const snapshot = readWatchEngagementSnapshot();
    likedVideoIds.value = snapshot.likedVideoIds;
    subscribedChannelIds.value = snapshot.subscribedChannelIds;
    sharedCountByVideoId.value = snapshot.sharedCountByVideoId;
    hydrated.value = true;
  }

  function isVideoLiked(videoId: string): boolean {
    const normalizedVideoId = videoId.trim();

    if (!normalizedVideoId) {
      return false;
    }

    hydrate();
    return likedVideoIds.value.includes(normalizedVideoId);
  }

  function toggleVideoLike(videoId: string): void {
    const normalizedVideoId = videoId.trim();

    if (!normalizedVideoId) {
      return;
    }

    hydrate();
    likedVideoIds.value = toggleStringEntry(
      likedVideoIds.value,
      normalizedVideoId
    );
    persist();
  }

  function isChannelSubscribed(channelId: string = DEFAULT_CHANNEL_ID): boolean {
    const normalizedChannelId = channelId.trim();

    if (!normalizedChannelId) {
      return false;
    }

    hydrate();
    return subscribedChannelIds.value.includes(normalizedChannelId);
  }

  function toggleChannelSubscription(
    channelId: string = DEFAULT_CHANNEL_ID
  ): void {
    const normalizedChannelId = channelId.trim();

    if (!normalizedChannelId) {
      return;
    }

    hydrate();
    subscribedChannelIds.value = toggleStringEntry(
      subscribedChannelIds.value,
      normalizedChannelId
    );
    persist();
  }

  function getShareCount(videoId: string): number {
    const normalizedVideoId = videoId.trim();

    if (!normalizedVideoId) {
      return 0;
    }

    hydrate();
    return sharedCountByVideoId.value[normalizedVideoId] ?? 0;
  }

  function recordShare(videoId: string): number {
    const normalizedVideoId = videoId.trim();

    if (!normalizedVideoId) {
      return 0;
    }

    hydrate();
    const currentCount = sharedCountByVideoId.value[normalizedVideoId] ?? 0;
    const nextCount = currentCount + 1;

    sharedCountByVideoId.value = {
      ...sharedCountByVideoId.value,
      [normalizedVideoId]: nextCount
    };
    persist();

    return nextCount;
  }

  function persist(): void {
    writeWatchEngagementSnapshot({
      likedVideoIds: likedVideoIds.value,
      subscribedChannelIds: subscribedChannelIds.value,
      sharedCountByVideoId: sharedCountByVideoId.value
    });
  }

  return {
    hydrate,
    isVideoLiked,
    toggleVideoLike,
    isChannelSubscribed,
    toggleChannelSubscription,
    getShareCount,
    recordShare
  };
});

function toggleStringEntry(collection: string[], value: string): string[] {
  if (collection.includes(value)) {
    return collection.filter((entry) => entry !== value);
  }

  return [value, ...collection];
}
