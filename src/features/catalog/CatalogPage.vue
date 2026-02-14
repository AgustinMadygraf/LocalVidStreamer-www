<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import type {
  ContinueWatchingItem,
  MyListItem
} from "@/domain/personalization";
import type { VideoSummary } from "@/domain/video";
import StatusBox from "@/components/StatusBox.vue";
import { useCatalogStore } from "@/features/catalog/catalogStore";
import { useCatalogSearchSync } from "@/features/catalog/useCatalogSearchSync";
import { usePersonalizationStore } from "@/features/personalization/personalizationStore";

const catalogStore = useCatalogStore();
const personalizationStore = usePersonalizationStore();
const route = useRoute();
const { onSearchInput, syncSearchFromRoute } = useCatalogSearchSync(catalogStore);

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
      <div class="card-body d-grid gap-3">
        <div class="row g-2 align-items-end">
          <div class="col-lg-8">
            <label for="catalog-search" class="form-label mb-1">Buscar en videos</label>
            <input
              id="catalog-search"
              :value="catalogStore.searchTerm"
              type="search"
              class="form-control"
              placeholder="Buscar por titulo"
              @input="onSearchInput"
            />
          </div>
        </div>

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
      <article
        v-for="video in sectionVideos"
        :key="video.id"
        class="feed-card card border-0 shadow-sm"
      >
        <RouterLink class="feed-card__thumb-link" :to="video.watchUrl">
          <img class="feed-card__thumb" :src="video.thumbnailUrl" :alt="video.title" />
        </RouterLink>

        <div class="feed-card__body">
          <RouterLink class="feed-card__title-link" :to="video.watchUrl">
            <h2 class="feed-card__title">{{ video.title }}</h2>
          </RouterLink>
          <p class="feed-card__meta mb-1">{{ video.category }}</p>
          <p v-if="historyMeta(video)" class="feed-card__resume mb-0">{{ historyMeta(video) }}</p>

          <button
            type="button"
            class="btn btn-sm mt-2"
            :class="isMyListVideo(video) ? 'btn-outline-danger' : 'btn-outline-secondary'"
            :aria-pressed="isMyListVideo(video)"
            :aria-label="
              isMyListVideo(video)
                ? `Quitar ${video.title} de mi lista`
                : `Guardar ${video.title} en mi lista`
            "
            @click="toggleMyList(video)"
          >
            {{ isMyListVideo(video) ? "Quitar de mi lista" : "Guardar" }}
          </button>
        </div>
      </article>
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
}

.feed-chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.feed-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1rem;
}

.feed-card {
  overflow: hidden;
  background: var(--surface-card);
  border: 1px solid var(--line-soft) !important;
  transition: transform 180ms ease, box-shadow 180ms ease;
}

.feed-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(15, 15, 15, 0.12) !important;
}

.feed-card__thumb-link {
  display: block;
}

.feed-card__thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: #e8e8e8;
}

.feed-card__body {
  display: grid;
  gap: 0.2rem;
  padding: 0.75rem;
}

.feed-card__title-link {
  text-decoration: none;
}

.feed-card__title {
  margin: 0;
  font-size: 0.98rem;
  line-height: 1.25;
  color: var(--text-primary);
}

.feed-card__meta {
  color: var(--text-secondary);
  font-size: 0.84rem;
}

.feed-card__resume {
  color: var(--text-muted);
  font-size: 0.8rem;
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
  .feed-grid {
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  }
}
</style>
