import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type {
  ContinueWatchingItem,
  MyListItem
} from "@/domain/personalization";
import type { VideoSummary } from "@/domain/video";
import {
  createContinueWatchingItem,
  createMyListItem,
  sortByMostRecent
} from "@/features/personalization/personalization.domain";
import {
  readPersonalizationSnapshot,
  writePersonalizationSnapshot
} from "@/features/personalization/personalizationStorage";

const MAX_MY_LIST_ITEMS = 48;
const MAX_CONTINUE_WATCHING_ITEMS = 24;

export const usePersonalizationStore = defineStore("personalization", () => {
  const hydrated = ref(false);
  const myListItems = ref<MyListItem[]>([]);
  const continueWatchingItems = ref<ContinueWatchingItem[]>([]);

  const myListVideos = computed<VideoSummary[]>(() => myListItems.value);

  function hydrate(): void {
    if (hydrated.value) {
      return;
    }

    const snapshot = readPersonalizationSnapshot();
    myListItems.value = snapshot.myList;
    continueWatchingItems.value = sortByMostRecent(snapshot.continueWatching);
    hydrated.value = true;
  }

  function isInMyList(videoId: string): boolean {
    hydrate();
    return myListItems.value.some((item) => item.id === videoId);
  }

  function toggleMyList(video: VideoSummary): void {
    hydrate();

    if (isInMyList(video.id)) {
      removeFromMyList(video.id);
      return;
    }

    addToMyList(video);
  }

  function addToMyList(video: VideoSummary): void {
    hydrate();

    if (isInMyList(video.id)) {
      return;
    }

    myListItems.value = [createMyListItem(video), ...myListItems.value].slice(
      0,
      MAX_MY_LIST_ITEMS
    );
    persist();
  }

  function removeFromMyList(videoId: string): void {
    hydrate();

    myListItems.value = myListItems.value.filter((item) => item.id !== videoId);
    persist();
  }

  function getContinueWatchingByVideoId(videoId: string): ContinueWatchingItem | null {
    hydrate();
    return continueWatchingItems.value.find((item) => item.id === videoId) ?? null;
  }

  function recordProgress(
    video: VideoSummary,
    positionSeconds: number,
    durationSeconds: number
  ): void {
    hydrate();

    const item = createContinueWatchingItem(video, positionSeconds, durationSeconds);

    if (!item) {
      clearProgress(video.id);
      return;
    }

    const remaining = continueWatchingItems.value.filter(
      (entry) => entry.id !== video.id
    );

    continueWatchingItems.value = sortByMostRecent([item, ...remaining]).slice(
      0,
      MAX_CONTINUE_WATCHING_ITEMS
    );
    persist();
  }

  function clearProgress(videoId: string): void {
    hydrate();

    const previousLength = continueWatchingItems.value.length;
    continueWatchingItems.value = continueWatchingItems.value.filter(
      (item) => item.id !== videoId
    );

    if (continueWatchingItems.value.length !== previousLength) {
      persist();
    }
  }

  function persist(): void {
    writePersonalizationSnapshot({
      myList: myListItems.value,
      continueWatching: continueWatchingItems.value
    });
  }

  return {
    myListItems,
    myListVideos,
    continueWatchingItems,
    hydrate,
    isInMyList,
    toggleMyList,
    addToMyList,
    removeFromMyList,
    getContinueWatchingByVideoId,
    recordProgress,
    clearProgress
  };
});
