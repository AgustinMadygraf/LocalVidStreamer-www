<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import StatusBox from "@/components/StatusBox.vue";
import SubtitleStatus from "@/components/SubtitleStatus.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useWatchStore } from "@/features/watch/watchStore";
import {
  DEFAULT_CHANNEL_ID,
  useWatchEngagementStore
} from "@/features/watch/watchEngagementStore";
import { formatDuration } from "@/utils/time";
import { usePersonalizationStore } from "@/features/personalization/personalizationStore";
import { createSummaryFromWatchDetails } from "@/features/personalization/videoSummary";
import type { VideoSummary } from "@/domain/video";

const watchStore = useWatchStore();
const engagementStore = useWatchEngagementStore();
const personalizationStore = usePersonalizationStore();
const route = useRoute();
const player = ref<HTMLVideoElement | null>(null);
const durationLabel = ref("Cargando...");
const resolutionLabel = ref("Cargando...");
const lastPersistedSecond = ref(0);
const shareFeedback = ref<string | null>(null);

const videoId = computed(() => {
  const raw = route.query.v;
  return typeof raw === "string" ? raw : "";
});

const currentSummary = computed(() => {
  if (!watchStore.details) {
    return null;
  }

  return createSummaryFromWatchDetails(watchStore.details);
});

const inMyList = computed(() => {
  if (!currentSummary.value) {
    return false;
  }

  return personalizationStore.isInMyList(currentSummary.value.id);
});

const showSubtitleTrack = computed(() => {
  if (!watchStore.details?.subtitleUrl) {
    return false;
  }

  return watchStore.subtitleStatus.code !== "missing";
});

const isLiked = computed(() => {
  const currentVideoId = watchStore.details?.id ?? "";
  return engagementStore.isVideoLiked(currentVideoId);
});

const shareCount = computed(() => {
  const currentVideoId = watchStore.details?.id ?? "";
  return engagementStore.getShareCount(currentVideoId);
});

const isSubscribed = computed(() => {
  return engagementStore.isChannelSubscribed(DEFAULT_CHANNEL_ID);
});

async function loadPage(): Promise<void> {
  await watchStore.load(videoId.value);
}

function onMetadataLoaded(): void {
  const node = player.value;

  if (!node) {
    return;
  }

  durationLabel.value = formatDuration(node.duration);
  resolutionLabel.value = `${node.videoWidth}x${node.videoHeight}`;

  const currentVideoId = watchStore.details?.id;

  if (!currentVideoId) {
    return;
  }

  const tracked = personalizationStore.getContinueWatchingByVideoId(currentVideoId);

  if (!tracked) {
    return;
  }

  if (tracked.positionSeconds > 0 && tracked.positionSeconds < node.duration - 3) {
    node.currentTime = tracked.positionSeconds;
  }
}

function toggleMyList(): void {
  if (!currentSummary.value) {
    return;
  }

  personalizationStore.toggleMyList(currentSummary.value);
}

function toggleRelatedMyList(video: VideoSummary): void {
  personalizationStore.toggleMyList(video);
}

function toggleLike(): void {
  const currentVideoId = watchStore.details?.id;

  if (!currentVideoId) {
    return;
  }

  engagementStore.toggleVideoLike(currentVideoId);
}

function toggleSubscribe(): void {
  engagementStore.toggleChannelSubscription(DEFAULT_CHANNEL_ID);
}

async function shareCurrentVideo(): Promise<void> {
  const currentVideoId = watchStore.details?.id;

  if (!currentVideoId) {
    return;
  }

  const nextShareCount = engagementStore.recordShare(currentVideoId);
  const shareUrl = `${window.location.origin}/watch?v=${encodeURIComponent(currentVideoId)}`;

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

function onTimeUpdate(): void {
  persistProgress(false);
}

function onPause(): void {
  persistProgress(true);
}

function onEnded(): void {
  const currentVideoId = watchStore.details?.id;

  if (!currentVideoId) {
    return;
  }

  personalizationStore.clearProgress(currentVideoId);
}

function persistProgress(force: boolean): void {
  const node = player.value;

  if (!node || !currentSummary.value) {
    return;
  }

  if (!Number.isFinite(node.duration) || node.duration <= 0) {
    return;
  }

  const currentSecond = Math.floor(node.currentTime);

  if (!force && Math.abs(currentSecond - lastPersistedSecond.value) < 5) {
    return;
  }

  lastPersistedSecond.value = currentSecond;
  personalizationStore.recordProgress(currentSummary.value, node.currentTime, node.duration);
}

onMounted(async () => {
  engagementStore.hydrate();
  personalizationStore.hydrate();
  await loadPage();
});

watch(videoId, async () => {
  durationLabel.value = "Cargando...";
  resolutionLabel.value = "Cargando...";
  lastPersistedSecond.value = 0;
  shareFeedback.value = null;
  await loadPage();
});
</script>

<template>
  <section class="container-xl py-3 d-grid gap-3 watch-page">
    <StatusBox
      v-if="watchStore.loading"
      kind="loading"
      message="Cargando reproductor..."
    />
    <StatusBox v-else-if="watchStore.error" kind="error" :message="watchStore.error" />

    <template v-else-if="watchStore.details">
      <header class="d-grid gap-1">
        <p class="text-uppercase small text-light-emphasis mb-0">Reproduciendo ahora</p>
        <h1 class="display-6 fw-semibold mb-0">{{ watchStore.details.title }}</h1>
      </header>

      <section class="d-flex flex-wrap align-items-center gap-2 watch-social-actions">
        <button
          type="button"
          class="btn btn-sm"
          :class="isLiked ? 'btn-danger' : 'btn-outline-secondary'"
          @click="toggleLike"
        >
          {{ isLiked ? "Te gusta" : "Me gusta" }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary"
          @click="shareCurrentVideo"
        >
          Compartir ({{ shareCount }})
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="isSubscribed ? 'btn-dark' : 'btn-outline-dark'"
          @click="toggleSubscribe"
        >
          {{ isSubscribed ? "Suscrito" : "Suscribirse" }}
        </button>
        <span v-if="shareFeedback" class="small text-secondary-emphasis">
          {{ shareFeedback }}
        </span>
      </section>

      <div class="row g-3">
        <article class="col-12 col-lg-8 d-grid gap-2">
          <div class="card bg-black border-secondary-subtle overflow-hidden">
            <video
              ref="player"
              class="w-100 player"
              controls
              autoplay
              :src="watchStore.details.videoUrl"
              @loadedmetadata="onMetadataLoaded"
              @timeupdate="onTimeUpdate"
              @pause="onPause"
              @ended="onEnded"
            >
              <track
                v-if="showSubtitleTrack"
                kind="subtitles"
                srclang="es"
                label="Espanol"
                :src="watchStore.details.subtitleUrl"
                default
              />
            </video>
          </div>

          <SubtitleStatus :status="watchStore.subtitleStatus" />
        </article>

        <aside class="col-12 col-lg-4">
          <div class="card bg-dark border-secondary-subtle h-100">
            <div class="card-body d-grid gap-3">
              <h2 class="h4 mb-0">Informacion del video</h2>

              <dl class="mb-0 d-grid gap-2">
                <div class="d-flex justify-content-between gap-2">
                  <dt class="text-secondary-emphasis mb-0">Duracion</dt>
                  <dd class="mb-0 fw-semibold">{{ durationLabel }}</dd>
                </div>
                <div class="d-flex justify-content-between gap-2">
                  <dt class="text-secondary-emphasis mb-0">Resolucion</dt>
                  <dd class="mb-0 fw-semibold">{{ resolutionLabel }}</dd>
                </div>
                <div class="d-flex justify-content-between gap-2">
                  <dt class="text-secondary-emphasis mb-0">Formato</dt>
                  <dd class="mb-0 fw-semibold">{{ watchStore.details.extension }}</dd>
                </div>
              </dl>

              <button
                type="button"
                class="btn"
                :class="inMyList ? 'btn-outline-danger' : 'btn-outline-light'"
                @click="toggleMyList"
              >
                {{ inMyList ? "Quitar de mi lista" : "Agregar a mi lista" }}
              </button>

              <a class="btn btn-danger" :href="watchStore.details.videoUrl" download>
                Descargar video
              </a>
            </div>
          </div>
        </aside>
      </div>

      <section class="d-grid gap-2">
        <h2 class="h3 mb-0">Videos relacionados</h2>
        <div class="related-grid d-flex gap-3 overflow-auto pb-2">
          <VideoCard
            v-for="video in watchStore.relatedVideos"
            :key="video.id"
            :video="video"
            :in-my-list="personalizationStore.isInMyList(video.id)"
            :show-my-list-action="true"
            @toggle-my-list="toggleRelatedMyList"
          />
        </div>
      </section>
    </template>
  </section>
</template>

<style scoped>
.watch-page {
  padding-bottom: 2.75rem;
}

.watch-social-actions .btn {
  border-radius: 999px;
}

.player {
  background: #000;
  max-height: min(72vh, 760px);
}

.related-grid::-webkit-scrollbar {
  height: 8px;
}

.related-grid::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.28);
  border-radius: 999px;
}
</style>
