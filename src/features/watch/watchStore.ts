import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { SubtitleStatus } from "@/domain/subtitle";
import type { WatchDetails } from "@/domain/video";
import { getAppContainer } from "@/application/runtimeContainer";
import { isTestMode, shouldUseDevLogs, toErrorMessage } from "@/utils/errors";

const PENDING_SUBTITLE_STATUS: SubtitleStatus = {
  color: "orange",
  message: "Verificando estado de subtitulos..."
};

export const useWatchStore = defineStore("watch", () => {
  const details = ref<WatchDetails | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const subtitleStatus = ref<SubtitleStatus>(PENDING_SUBTITLE_STATUS);

  const relatedVideos = computed(() => details.value?.related ?? []);

  async function load(videoId: string): Promise<void> {
    if (!isTestMode()) {
      console.info("[watchStore] Loading watch page data.", {
        videoId
      });
    }

    if (!videoId.trim()) {
      loading.value = false;
      details.value = null;
      error.value = "Falta el id del video. Se esperaba el parametro ?v=<video-id>.";
      subtitleStatus.value = {
        color: "orange",
        message: "Se omitio la verificacion de subtitulos porque falta el id del video."
      };

      if (!isTestMode()) {
        console.warn("[watchStore] Missing video id. Aborting watch load.", {
          videoId
        });
      }

      return;
    }

    loading.value = true;
    error.value = null;
    subtitleStatus.value = PENDING_SUBTITLE_STATUS;

    try {
      const playback = await getAppContainer().getWatchPlayback(videoId);
      details.value = playback.details;
      subtitleStatus.value = playback.subtitleStatus;

      if (shouldUseDevLogs()) {
        console.log("[watchStore] Watch playback loaded.", {
          id: playback.details.id,
          subtitleCode: playback.subtitleStatus.code ?? "unknown"
        });
      }
    } catch (fetchError) {
      error.value = toErrorMessage(fetchError);
      details.value = null;
      subtitleStatus.value = {
        color: "red",
        message: "Se omitio la verificacion de subtitulos porque fallo la carga del video."
      };

      if (!isTestMode()) {
        console.error("[watchStore] Watch load failed.", {
          videoId,
          error: toErrorMessage(fetchError)
        });
      }
    } finally {
      loading.value = false;

      if (!isTestMode()) {
        console.info("[watchStore] Watch load finished.", {
          videoId,
          loading: loading.value,
          hasDetails: Boolean(details.value),
          error: error.value
        });
      }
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
