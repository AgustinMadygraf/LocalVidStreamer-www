<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { VideoSummary } from "@/domain/video";
import StatusBox from "@/components/StatusBox.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useCatalogStore } from "@/features/catalog/catalogStore";
import { usePersonalizationStore } from "@/features/personalization/personalizationStore";

const catalogStore = useCatalogStore();
const personalizationStore = usePersonalizationStore();
const route = useRoute();
const router = useRouter();

const heroVideo = computed(
  () => catalogStore.filteredVideos[0] ?? catalogStore.catalog?.videos[0]
);

const heroInMyList = computed(() => {
  if (!heroVideo.value) {
    return false;
  }

  return personalizationStore.isInMyList(heroVideo.value.id);
});

function onSearchInput(event: Event): void {
  const target = event.target;

  if (!(target instanceof HTMLInputElement)) {
    return;
  }

  const normalized = target.value;
  catalogStore.setSearchTerm(normalized);

  void router.replace({
    path: "/",
    query: normalized.trim().length > 0 ? { q: normalized } : {}
  });
}

function toggleHeroMyList(): void {
  if (!heroVideo.value) {
    return;
  }

  personalizationStore.toggleMyList(heroVideo.value);
}

function toggleMyList(video: VideoSummary): void {
  personalizationStore.toggleMyList(video);
}

function formatResumeLabel(seconds: number): string {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const remainingSeconds = whole % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function applySearchFromQuery(): void {
  const rawQuery = route.query.q;
  catalogStore.setSearchTerm(typeof rawQuery === "string" ? rawQuery : "");
}

onMounted(async () => {
  personalizationStore.hydrate();
  applySearchFromQuery();
  await catalogStore.load();
});

watch(
  () => route.query.q,
  () => {
    applySearchFromQuery();
  }
);
</script>

<template>
  <section class="container-xl py-3 d-grid gap-4 catalog-page">
    <header class="card text-bg-dark border-0 hero-card overflow-hidden">
      <img
        class="hero-image"
        :src="heroVideo?.thumbnailUrl ?? '/static/_default_thumbnail.jpg'"
        :alt="heroVideo?.title ?? 'Portada principal'"
      />
      <div class="card-img-overlay hero-overlay d-flex flex-column justify-content-end">
        <p class="text-uppercase small text-light-emphasis mb-1">Originales Gioutube</p>
        <h1 class="display-5 fw-semibold mb-2">{{ heroVideo?.title ?? "Biblioteca local" }}</h1>
        <p class="lead mb-3 hero-description">
          Streaming privado con categorias, progreso de reproduccion y lista personal.
        </p>
        <div class="d-flex flex-wrap gap-2">
          <RouterLink v-if="heroVideo" :to="heroVideo.watchUrl" class="btn btn-danger btn-lg">
            Reproducir
          </RouterLink>
          <button
            type="button"
            class="btn btn-lg"
            :class="heroInMyList ? 'btn-outline-danger' : 'btn-outline-light'"
            @click="toggleHeroMyList"
          >
            {{ heroInMyList ? "Quitar de mi lista" : "Agregar a mi lista" }}
          </button>
        </div>
      </div>
    </header>

    <section v-if="personalizationStore.continueWatchingItems.length > 0" class="d-grid gap-3">
      <div class="d-flex justify-content-between align-items-end">
        <h2 class="h3 mb-0">Continuar viendo</h2>
      </div>
      <div class="row g-3">
        <div
          v-for="item in personalizationStore.continueWatchingItems"
          :key="`resume-${item.id}`"
          class="col-12 col-md-6 col-xl-4"
        >
          <RouterLink :to="item.watchUrl" class="card text-bg-dark border-secondary-subtle h-100 text-decoration-none">
            <img class="card-img-top continue-thumb" :src="item.thumbnailUrl" :alt="item.title" />
            <div class="card-body">
              <h3 class="h5 mb-1">{{ item.title }}</h3>
              <p class="small text-secondary mb-2">
                Retomar desde {{ formatResumeLabel(item.positionSeconds) }}
              </p>
              <div class="progress" role="progressbar" aria-label="Progreso de reproduccion">
                <div class="progress-bar bg-danger" :style="{ width: `${item.progressPercent}%` }"></div>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <section v-if="personalizationStore.myListVideos.length > 0" class="d-grid gap-3">
      <h2 class="h3 mb-0">Mi lista</h2>
      <div class="video-scroll d-flex gap-3 overflow-auto pb-2">
        <VideoCard
          v-for="video in personalizationStore.myListVideos"
          :key="`my-list-${video.id}`"
          :video="video"
          :in-my-list="personalizationStore.isInMyList(video.id)"
          :show-my-list-action="true"
          @toggle-my-list="toggleMyList"
        />
      </div>
    </section>

    <section class="card bg-dark border-secondary-subtle p-3 d-grid gap-3">
      <div class="row g-3 align-items-end">
        <div class="col-lg-7">
          <p class="text-uppercase small text-light-emphasis mb-1">Explorar</p>
          <h2 class="h3 mb-0">Catalogo</h2>
        </div>
        <div class="col-lg-5">
          <label for="catalog-search" class="form-label">Buscar</label>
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

      <div class="d-flex flex-wrap gap-2" role="toolbar" aria-label="Filtros por categoria">
        <button
          v-for="category in catalogStore.categories"
          :key="category"
          type="button"
          class="btn btn-sm text-capitalize"
          :class="category === catalogStore.activeCategory ? 'btn-danger' : 'btn-outline-light'"
          @click="catalogStore.setCategory(category)"
        >
          {{ category }}
        </button>
      </div>
    </section>

    <StatusBox
      v-if="catalogStore.loading"
      kind="loading"
      message="Cargando catalogo..."
    />
    <StatusBox
      v-else-if="catalogStore.error"
      kind="error"
      :message="catalogStore.error"
    />
    <StatusBox
      v-else-if="catalogStore.filteredVideos.length === 0"
      kind="empty"
      message="No hay videos para los filtros actuales."
    />

    <div v-else class="d-grid gap-4">
      <section
        v-for="group in catalogStore.groupedVideos"
        :key="group.category"
        class="d-grid gap-2"
      >
        <h3 class="h4 mb-0">{{ group.category }}</h3>
        <div class="video-scroll d-flex gap-3 overflow-auto pb-2">
          <VideoCard
            v-for="video in group.videos"
            :key="video.id"
            :video="video"
            :in-my-list="personalizationStore.isInMyList(video.id)"
            :show-my-list-action="true"
            @toggle-my-list="toggleMyList"
          />
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.catalog-page {
  padding-bottom: 2.75rem;
}

.hero-card {
  min-height: min(60vw, 480px);
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-overlay {
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.9) 0%,
    rgba(0, 0, 0, 0.45) 55%,
    rgba(0, 0, 0, 0.2) 100%
  );
}

.hero-description {
  max-width: 52ch;
}

.continue-thumb {
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.progress {
  height: 0.42rem;
}

.video-scroll::-webkit-scrollbar {
  height: 8px;
}

.video-scroll::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.28);
  border-radius: 999px;
}

@media (max-width: 991px) {
  .hero-card {
    min-height: 320px;
  }
}
</style>
