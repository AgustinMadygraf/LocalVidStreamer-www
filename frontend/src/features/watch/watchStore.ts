import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { SubtitleStatus } from "@/features/watch/subtitle.domain";
import type { WatchDetails } from "@/domain/video";
import { getAppContainer } from "@/application/runtimeContainer";

const PENDING_SUBTITLE_STATUS: SubtitleStatus = {
  color: "orange",
  message: "Checking subtitle status..."
};

export const useWatchStore = defineStore("watch", () => {
  const details = ref<WatchDetails | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const subtitleStatus = ref<SubtitleStatus>(PENDING_SUBTITLE_STATUS);

  const relatedVideos = computed(() => details.value?.related ?? []);

  async function load(videoId: string): Promise<void> {
    loading.value = true;
    error.value = null;
    subtitleStatus.value = PENDING_SUBTITLE_STATUS;

    try {
      const playback = await getAppContainer().getWatchPlayback(videoId);
      details.value = playback.details;
      subtitleStatus.value = playback.subtitleStatus;
    } catch (fetchError) {
      error.value = toMessage(fetchError);
      details.value = null;
      subtitleStatus.value = {
        color: "red",
        message: "Subtitle verification skipped because watch payload failed."
      };
    } finally {
      loading.value = false;
    }
  }

  return {
    details,
    loading,
    error,
    subtitleStatus,
    relatedVideos,
    load
  };
});

function toMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
