<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import StatusBox from "@/components/StatusBox.vue";
import SubtitleStatus from "@/components/SubtitleStatus.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useWatchStore } from "@/stores/watchStore";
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
            Download video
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
  gap: 1.2rem;
  padding-top: 1.25rem;
  padding-bottom: 2rem;
}

.watch-header > h1 {
  margin: 0;
  font-size: clamp(1.3rem, 2vw, 1.9rem);
}

.watch-layout {
  display: grid;
  gap: 1rem;
  grid-template-columns: 2fr 1fr;
}

.player-panel {
  display: grid;
  gap: 0.85rem;
}

.player {
  width: 100%;
  border-radius: 12px;
  border: 1px solid var(--surface-700);
  background: black;
}

.info-panel {
  border-radius: 12px;
  border: 1px solid var(--surface-700);
  background: var(--surface-800);
  padding: 1rem;
}

.info-panel > h2 {
  margin-top: 0;
}

dl {
  margin: 0;
  display: grid;
  gap: 0.7rem;
}

dl > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

dt {
  color: var(--text-muted);
}

dd {
  margin: 0;
}

.download-btn {
  margin-top: 1rem;
  display: inline-flex;
  text-decoration: none;
  color: var(--text-primary);
  background: color-mix(in srgb, var(--brand) 75%, black);
  padding: 0.55rem 0.8rem;
  border-radius: 9px;
}

.related {
  display: grid;
  gap: 0.85rem;
}

.related > h2 {
  margin: 0;
  font-size: 1.1rem;
}

.related-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}

@media (max-width: 1024px) {
  .watch-layout {
    grid-template-columns: 1fr;
  }
}
</style>
