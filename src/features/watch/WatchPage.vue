<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import StatusBox from "@/components/StatusBox.vue";
import SubtitleStatus from "@/components/SubtitleStatus.vue";
import VideoCard from "@/components/VideoCard.vue";
import type { VideoSummary } from "@/domain/video";
import { usePersonalizationStore } from "@/features/personalization/personalizationStore";
import { createSummaryFromWatchDetails } from "@/features/personalization/videoSummary";
import { useWatchSocialActions } from "@/features/watch/useWatchSocialActions";
import { useWatchStore } from "@/features/watch/watchStore";
import { displayTitle } from "@/utils/displayTitle";
import { formatDuration } from "@/utils/time";

const watchStore = useWatchStore();
const personalizationStore = usePersonalizationStore();
const route = useRoute();
const player = ref<HTMLVideoElement | null>(null);
const durationLabel = ref("Cargando...");
const resolutionLabel = ref("Cargando...");
const lastPersistedSecond = ref(0);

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

const displayWatchTitle = computed(() => {
  if (!watchStore.details) {
    return "";
  }

  return displayTitle(watchStore.details.title);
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

const currentVideoId = computed(() => watchStore.details?.id ?? "");
const {
  hydrate: hydrateWatchSocial,
  isLiked,
  shareCount,
  isSubscribed,
  shareFeedback,
  toggleLike,
  toggleSubscribe,
  shareCurrentVideo,
  resetShareFeedback
} = useWatchSocialActions(currentVideoId);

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

  const activeVideoId = watchStore.details?.id;

  if (!activeVideoId) {
    return;
  }

  const tracked = personalizationStore.getContinueWatchingByVideoId(activeVideoId);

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

function addRelatedToList(video: VideoSummary): void {
  personalizationStore.addToMyList(video);
}

function onTimeUpdate(): void {
  persistProgress(false);
}

function onPause(): void {
  persistProgress(true);
}

function onEnded(): void {
  const activeVideoId = watchStore.details?.id;

  if (!activeVideoId) {
    return;
  }

  personalizationStore.clearProgress(activeVideoId);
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
  hydrateWatchSocial();
  personalizationStore.hydrate();
  await loadPage();
});

watch(videoId, async () => {
  durationLabel.value = "Cargando...";
  resolutionLabel.value = "Cargando...";
  lastPersistedSecond.value = 0;
  resetShareFeedback();
  await loadPage();
});
</script>

<template>
  <section class="watch-page py-3 d-grid gap-3">
    <section v-if="watchStore.loading" class="watch-skeleton" aria-label="Cargando reproductor">
      <div class="watch-skeleton__player skeleton"></div>
      <div class="watch-skeleton__panel skeleton"></div>
    </section>
    <StatusBox v-else-if="watchStore.error" kind="error" :message="watchStore.error" />

    <template v-else-if="watchStore.details">
      <div class="watch-layout">
        <article class="watch-main d-grid gap-3">
          <div class="watch-player card border-0 overflow-hidden">
            <video
              ref="player"
              class="w-100 player"
              controls
              autoplay
              :aria-label="`Reproductor de video: ${displayWatchTitle}`"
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

          <header class="watch-main__header d-grid gap-1">
            <p class="text-uppercase small text-secondary mb-0">Reproduciendo ahora</p>
            <h1 class="watch-main__title mb-0">{{ displayWatchTitle }}</h1>
          </header>

          <section class="d-flex flex-wrap align-items-center gap-2 watch-social-actions">
            <button
              type="button"
              class="btn btn-sm"
              :class="isLiked ? 'btn-danger' : 'btn-outline-secondary'"
              :aria-pressed="isLiked"
              :aria-label="
                isLiked ? `Quitar me gusta a ${displayWatchTitle}` : `Marcar me gusta en ${displayWatchTitle}`
              "
              @click="toggleLike"
            >
              {{ isLiked ? "Te gusta" : "Me gusta" }}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-outline-secondary"
              :aria-label="`Compartir ${displayWatchTitle}`"
              @click="shareCurrentVideo"
            >
              Compartir ({{ shareCount }})
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="isSubscribed ? 'btn-dark' : 'btn-outline-dark'"
              :aria-pressed="isSubscribed"
              :aria-label="
                isSubscribed ? `Cancelar suscripcion a ${displayWatchTitle}` : `Suscribirse para ${displayWatchTitle}`
              "
              @click="toggleSubscribe"
            >
              {{ isSubscribed ? "Suscrito" : "Suscribirse" }}
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="inMyList ? 'btn-outline-danger' : 'btn-outline-secondary'"
              :aria-pressed="inMyList"
              :aria-label="
                inMyList
                  ? `Quitar ${displayWatchTitle} de mi lista`
                  : `Guardar ${displayWatchTitle} en mi lista`
              "
              @click="toggleMyList"
            >
              {{ inMyList ? "Guardado" : "Guardar" }}
            </button>
            <a class="btn btn-sm btn-outline-secondary" :href="watchStore.details.videoUrl" download>
              Descargar
            </a>
            <span v-if="shareFeedback" class="small text-secondary-emphasis" aria-live="polite">
              {{ shareFeedback }}
            </span>
          </section>

          <p class="watch-description mb-0">
            Reproduccion local del archivo <strong>{{ watchStore.details.id }}</strong>.
            El contenido social se mantiene en modo mock para esta fase.
          </p>

          <details class="watch-details">
            <summary>Detalles del video</summary>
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
          </details>
        </article>

        <aside class="watch-related" aria-label="Videos relacionados">
          <h2 class="watch-related__title">Videos relacionados</h2>
          <div class="watch-related__list">
            <VideoCard
              v-for="video in watchStore.relatedVideos"
              :key="video.id"
              :video="video"
              layout="compact"
              :in-my-list="personalizationStore.isInMyList(video.id)"
              @toggle-my-list="toggleRelatedMyList"
              @add-to-list="addRelatedToList"
            />
          </div>
        </aside>
      </div>
    </template>
  </section>
</template>

<style scoped>
.watch-page {
  padding-bottom: var(--space-6);
}

.watch-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.watch-main__title {
  font-size: clamp(1.3rem, 2.2vw, 1.8rem);
  line-height: 1.25;
}

.watch-player {
  border: 1px solid var(--line-soft) !important;
  border-radius: var(--radius-lg);
}

.watch-social-actions .btn {
  border-radius: var(--radius-pill);
}

.watch-description {
  background: var(--surface-card);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-md);
  padding: var(--space-3);
  color: var(--text-secondary);
}

.watch-details {
  background: var(--surface-card);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
}

.watch-details summary {
  cursor: pointer;
  font-weight: 700;
  margin-bottom: var(--space-2);
}

.watch-related {
  min-width: 0;
}

.watch-related__title {
  margin: 0 0 var(--space-2);
  font-size: 1.2rem;
}

.watch-related__list {
  display: grid;
  gap: var(--space-2);
}

.watch-skeleton {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--space-3);
}

.watch-skeleton__player {
  min-height: min(56vw, 460px);
  border-radius: var(--radius-lg);
}

.watch-skeleton__panel {
  min-height: min(56vw, 460px);
  border-radius: var(--radius-lg);
}

.player {
  background: #111;
  max-height: min(72vh, 760px);
}

.skeleton {
  animation: skeleton-pulse 1.25s ease-in-out infinite;
  background: linear-gradient(90deg, #efefef 0%, #e4e4e4 50%, #efefef 100%);
  background-size: 200% 100%;
}

@keyframes skeleton-pulse {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

@media (min-width: 1200px) {
  .watch-layout {
    grid-template-columns: minmax(0, 1fr) minmax(320px, 380px);
    align-items: start;
  }
}

@media (max-width: 991px) {
  .watch-skeleton {
    grid-template-columns: 1fr;
  }

  .watch-skeleton__panel {
    min-height: 220px;
  }
}
</style>
