<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import type {
  ContinueWatchingItem
} from "@/domain/personalization";
import type { VideoSummary } from "@/domain/video";
import StatusBox from "@/components/StatusBox.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useCatalogStore } from "@/features/catalog/catalogStore";
import { useCatalogSearchSync } from "@/features/catalog/useCatalogSearchSync";
import { usePersonalizationStore } from "@/features/personalization/personalizationStore";

const catalogStore = useCatalogStore();
const personalizationStore = usePersonalizationStore();
const route = useRoute();
const { syncSearchFromRoute } = useCatalogSearchSync(catalogStore);

const activeSection = computed<"home" | "shorts" | "subscriptions" | "library" | "history">(() => {
  const raw = route.query.section;

  if (
    raw === "shorts" ||
    raw === "subscriptions" ||
    raw === "library" ||
    raw === "history"
  ) {
    return raw;
  }

  return "home";
});

const sectionTitle = computed(() => {
  if (activeSection.value === "shorts") {
    return "Shorts";
  }

  if (activeSection.value === "subscriptions") {
    return "Suscripciones";
  }

  if (activeSection.value === "library") {
    return "Biblioteca";
  }

  if (activeSection.value === "history") {
    return "Historial";
  }

  return "Inicio";
});

const sectionDescription = computed(() => {
  if (activeSection.value === "shorts") {
    return "Contenido rapido en formato corto (modo mock).";
  }

  if (activeSection.value === "subscriptions") {
    return "Canales seguidos y novedades (modo mock).";
  }

  if (activeSection.value === "library") {
    return "Tu coleccion guardada para acceso rapido.";
  }

  if (activeSection.value === "history") {
    return "Retoma reproducciones recientes desde donde quedaste.";
  }

  return "Explora recomendaciones y resultados de busqueda en un feed unico.";
});

const showGlobalChips = computed(() => {
  return activeSection.value === "home" || activeSection.value === "shorts";
});

const sectionVideos = computed<VideoSummary[]>(() => {
  if (activeSection.value === "library") {
    return personalizationStore.myListVideos;
  }

  if (activeSection.value === "history") {
    return personalizationStore.continueWatchingItems;
  }

  if (activeSection.value === "subscriptions") {
    return catalogStore.filteredVideos.filter((_, index) => index % 2 === 0);
  }

  if (activeSection.value === "shorts") {
    return [...catalogStore.filteredVideos].reverse();
  }

  return catalogStore.filteredVideos;
});

const historyById = computed<Record<string, ContinueWatchingItem>>(() => {
  return personalizationStore.continueWatchingItems.reduce<Record<string, ContinueWatchingItem>>(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {}
  );
});

const skeletonCount = computed(() => {
  if (activeSection.value === "shorts") {
    return 10;
  }

  return 8;
});

function setCategory(category: string): void {
  catalogStore.setCategory(category);
}

function toggleMyList(video: VideoSummary): void {
  personalizationStore.toggleMyList(video);
}

function addToList(video: VideoSummary): void {
  personalizationStore.addToMyList(video);
}

function isMyListVideo(video: VideoSummary): boolean {
  return personalizationStore.isInMyList(video.id);
}

function formatResumeLabel(seconds: number): string {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const remainingSeconds = whole % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function historyMeta(video: VideoSummary): string | null {
  const entry = historyById.value[video.id];

  if (!entry) {
    return null;
  }

  return `Retomar en ${formatResumeLabel(entry.positionSeconds)}`;
}

onMounted(async () => {
  personalizationStore.hydrate();
  syncSearchFromRoute();
  await catalogStore.load();
});
</script>

<template>
  <section class="catalog-page d-grid gap-3" aria-label="Feed de videos">
    <header class="feed-head card border-0 shadow-sm">
      <div class="card-body d-grid gap-1">
        <h1 class="h3 mb-0">{{ sectionTitle }}</h1>
        <p class="mb-0 text-secondary">{{ sectionDescription }}</p>
      </div>
    </header>

    <section v-if="showGlobalChips" class="feed-toolbar card border-0 shadow-sm">
      <div class="card-body">
        <div class="feed-chips" role="toolbar" aria-label="Filtros globales por categoria">
          <button
            v-for="category in catalogStore.categories"
            :key="category"
            type="button"
            class="btn btn-sm text-capitalize"
            :class="category === catalogStore.activeCategory ? 'btn-danger' : 'btn-outline-secondary'"
            :aria-pressed="category === catalogStore.activeCategory"
            aria-controls="catalog-feed-results"
            @click="setCategory(category)"
          >
            {{ category }}
          </button>
        </div>
      </div>
    </section>

    <StatusBox v-if="catalogStore.error" kind="error" :message="catalogStore.error" />

    <section v-else-if="catalogStore.loading" class="feed-grid" aria-label="Cargando videos">
      <article v-for="item in skeletonCount" :key="`sk-${item}`" class="feed-card card border-0 shadow-sm">
        <div class="feed-card__thumb feed-card__thumb--skeleton skeleton"></div>
        <div class="feed-card__body">
          <div class="skeleton skeleton-line skeleton-line--title"></div>
          <div class="skeleton skeleton-line"></div>
        </div>
      </article>
    </section>

    <StatusBox
      v-else-if="sectionVideos.length === 0"
      kind="empty"
      message="No hay videos para este filtro o seccion."
    />

    <section id="catalog-feed-results" v-else class="feed-grid">
      <VideoCard
        v-for="video in sectionVideos"
        :key="video.id"
        :video="video"
        :in-my-list="isMyListVideo(video)"
        :resume-label="historyMeta(video)"
        @toggle-my-list="toggleMyList"
        @add-to-list="addToList"
      />
    </section>
  </section>
</template>

<style scoped>
.catalog-page {
  padding-bottom: 2rem;
}

.feed-head,
.feed-toolbar {
  background: var(--surface-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--line-soft) !important;
}

.feed-chips {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
  scrollbar-width: thin;
  padding-bottom: var(--space-1);
}

.feed-chips .btn {
  border-radius: var(--radius-pill);
  flex: 0 0 auto;
  padding-inline: var(--space-3);
  font-weight: 600;
}

.feed-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: var(--space-3);
}

.feed-card {
  overflow: hidden;
  background: var(--surface-card);
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-lg);
}

.feed-card__body {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3);
}

.feed-card__thumb--skeleton {
  border-radius: 0;
}

.skeleton {
  animation: skeleton-pulse 1.25s ease-in-out infinite;
  background: linear-gradient(90deg, #efefef 0%, #e4e4e4 50%, #efefef 100%);
  background-size: 200% 100%;
  border-radius: 8px;
}

.skeleton-line {
  height: 12px;
}

.skeleton-line--title {
  height: 16px;
  width: 76%;
}

@keyframes skeleton-pulse {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

@media (max-width: 991px) {
  .catalog-page {
    gap: var(--space-2) !important;
  }
}

@media (min-width: 576px) {
  .feed-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 992px) {
  .feed-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1200px) {
  .feed-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (min-width: 1400px) {
  .feed-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

@media (min-width: 1800px) {
  .feed-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
</style>
