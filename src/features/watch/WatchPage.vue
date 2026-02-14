<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import StatusBox from "@/components/StatusBox.vue";
import SubtitleStatus from "@/components/SubtitleStatus.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useWatchStore } from "@/features/watch/watchStore";
import { formatDuration } from "@/utils/time";

const watchStore = useWatchStore();
const route = useRoute();
const player = ref<HTMLVideoElement | null>(null);
const durationLabel = ref("Loading...");
const resolutionLabel = ref("Loading...");

const videoId = computed(() => {
  const raw = route.query.v;
  return typeof raw === "string" ? raw : "";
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
}

onMounted(async () => {
  await loadPage();
});

watch(videoId, async () => {
  durationLabel.value = "Loading...";
  resolutionLabel.value = "Loading...";
  await loadPage();
});
</script>

<template>
  <section class="container watch-page">
    <StatusBox
      v-if="watchStore.loading"
      kind="loading"
      message="Loading watch page..."
    />
    <StatusBox v-else-if="watchStore.error" kind="error" :message="watchStore.error" />

    <template v-else-if="watchStore.details">
      <header class="watch-header">
        <p class="eyebrow">Now Playing</p>
        <h1>{{ watchStore.details.title }}</h1>
      </header>

      <div class="watch-layout">
        <article class="player-panel">
          <video
            ref="player"
            class="player"
            controls
            autoplay
            :src="watchStore.details.videoUrl"
            @loadedmetadata="onMetadataLoaded"
          >
            <track
              v-if="watchStore.details.subtitleUrl"
              kind="subtitles"
              srclang="es"
              label="Spanish"
              :src="watchStore.details.subtitleUrl"
              default
            />
          </video>

          <SubtitleStatus :status="watchStore.subtitleStatus" />
        </article>

        <aside class="info-panel">
          <h2>Video Info</h2>
          <dl>
            <div>
              <dt>Duration</dt>
              <dd>{{ durationLabel }}</dd>
            </div>
            <div>
              <dt>Resolution</dt>
              <dd>{{ resolutionLabel }}</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>{{ watchStore.details.extension }}</dd>
            </div>
          </dl>
          <a class="download-btn" :href="watchStore.details.videoUrl" download>
            Descargar video
          </a>
        </aside>
      </div>

      <section class="related">
        <h2>Related Videos</h2>
        <div class="related-grid">
          <VideoCard
            v-for="video in watchStore.relatedVideos"
            :key="video.id"
            :video="video"
          />
        </div>
      </section>
    </template>
  </section>
</template>

<style scoped>
.watch-page {
  display: grid;
  gap: 1.4rem;
  padding-top: 1rem;
  padding-bottom: 2.5rem;
}

.eyebrow {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 0.68rem;
  color: var(--text-muted);
}

.watch-header > h1 {
  margin: 0.1rem 0 0;
  font-size: clamp(1.9rem, 4vw, 3rem);
  line-height: 1;
}

.watch-layout {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 2fr 1fr;
}

.player-panel {
  display: grid;
  gap: 0.9rem;
}

.player {
  width: 100%;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: black;
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.4);
}

.info-panel {
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: linear-gradient(
    175deg,
    rgba(32, 32, 32, 0.96) 0%,
    rgba(20, 20, 20, 0.95) 100%
  );
  padding: 1.15rem;
}

.info-panel > h2 {
  margin: 0 0 0.8rem;
  font-size: 1.7rem;
  line-height: 1;
}

dl {
  margin: 0;
  display: grid;
  gap: 0.85rem;
}

dl > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

dt {
  color: var(--text-muted);
  font-size: 0.85rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

dd {
  margin: 0;
  font-weight: 700;
}

.download-btn {
  margin-top: 1.2rem;
  display: inline-flex;
  text-decoration: none;
  color: var(--text-primary);
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--brand-bright) 70%, #ffffff 0%),
    var(--brand)
  );
  padding: 0.6rem 0.95rem;
  border-radius: 6px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.76rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.related {
  display: grid;
  gap: 1rem;
}

.related > h2 {
  margin: 0;
  font-size: 1.9rem;
  line-height: 1;
}

.related-grid {
  display: flex;
  gap: 0.9rem;
  overflow-x: auto;
  padding-bottom: 0.45rem;
  scroll-snap-type: x mandatory;
}

.related-grid > * {
  scroll-snap-align: start;
}

.related-grid::-webkit-scrollbar {
  height: 8px;
}

.related-grid::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.24);
  border-radius: 999px;
}

@media (max-width: 1024px) {
  .watch-layout {
    grid-template-columns: 1fr;
  }
}
</style>
