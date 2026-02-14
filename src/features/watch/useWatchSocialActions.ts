import { computed, ref, type ComputedRef } from "vue";
import {
  DEFAULT_CHANNEL_ID,
  useWatchEngagementStore
} from "@/features/watch/watchEngagementStore";

export function useWatchSocialActions(currentVideoId: ComputedRef<string>) {
  const engagementStore = useWatchEngagementStore();
  const shareFeedback = ref<string | null>(null);

  const isLiked = computed(() => {
    return engagementStore.isVideoLiked(currentVideoId.value);
  });

  const shareCount = computed(() => {
    return engagementStore.getShareCount(currentVideoId.value);
  });

  const isSubscribed = computed(() => {
    return engagementStore.isChannelSubscribed(DEFAULT_CHANNEL_ID);
  });

  function hydrate(): void {
    engagementStore.hydrate();
  }

  function toggleLike(): void {
    if (!currentVideoId.value) {
      return;
    }

    engagementStore.toggleVideoLike(currentVideoId.value);
  }

  function toggleSubscribe(): void {
    engagementStore.toggleChannelSubscription(DEFAULT_CHANNEL_ID);
  }

  async function shareCurrentVideo(): Promise<void> {
    if (!currentVideoId.value) {
      return;
    }

    const nextShareCount = engagementStore.recordShare(currentVideoId.value);
    const shareUrl = `${window.location.origin}/watch?v=${encodeURIComponent(currentVideoId.value)}`;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        shareFeedback.value = `Enlace copiado. Compartido ${nextShareCount} veces.`;
        return;
      } catch {
        // Fallback to inline URL message when clipboard API fails.
      }
    }

    shareFeedback.value = `Enlace listo: ${shareUrl} (compartido ${nextShareCount} veces).`;
  }

  function resetShareFeedback(): void {
    shareFeedback.value = null;
  }

  return {
    hydrate,
    isLiked,
    shareCount,
    isSubscribed,
    shareFeedback,
    toggleLike,
    toggleSubscribe,
    shareCurrentVideo,
    resetShareFeedback
  };
}
