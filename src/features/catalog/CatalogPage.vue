<script setup lang="ts">
import { computed, onMounted } from "vue";
import StatusBox from "@/components/StatusBox.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useCatalogStore } from "@/features/catalog/catalogStore";

const catalogStore = useCatalogStore();
const heroVideo = computed(
  () => catalogStore.filteredVideos[0] ?? catalogStore.catalog?.videos[0]
);

onMounted(async () => {
  await catalogStore.load();
});
</script>

<template>
  <section class="container page">
    <header class="hero">
      <div class="hero__overlay"></div>
      <div class="hero__content">
        <p class="eyebrow">Gioutube Originals</p>
        <h1>{{ heroVideo?.title ?? "Video Library" }}</h1>
        <p class="hero__description">
          Tu catálogo privado con navegación rápida, filtros por categoría y reproducción directa.
        </p>
        <div class="hero__actions">
          <RouterLink v-if="heroVideo" :to="heroVideo.watchUrl" class="hero-btn hero-btn--primary">
            ▶ Reproducir
          </RouterLink>
          <button type="button" class="hero-btn hero-btn--ghost">
            + Mi lista
          </button>
        </div>
      </div>
    </header>

    <header class="page__header">
      <div class="page__title">
        <p class="eyebrow">Browse</p>
        <h2>Explorar catálogo</h2>
      </div>
      <label class="search">
        <span>Search</span>
        <input
          :value="catalogStore.searchTerm"
          type="search"
          placeholder="Search video title"
          @input="
            catalogStore.setSearchTerm(
              ($event.target as HTMLInputElement).value
            )
          "
        />
      </label>
    </header>

    <div class="filters" role="toolbar" aria-label="Category filters">
      <button
        v-for="category in catalogStore.categories"
        :key="category"
        type="button"
        class="chip"
        :class="{ 'chip--active': category === catalogStore.activeCategory }"
        @click="catalogStore.setCategory(category)"
      >
        {{ category }}
      </button>
    </div>

    <StatusBox
      v-if="catalogStore.loading"
      kind="loading"
      message="Loading catalog..."
    />
    <StatusBox
      v-else-if="catalogStore.error"
      kind="error"
      :message="catalogStore.error"
    />
    <StatusBox
      v-else-if="catalogStore.filteredVideos.length === 0"
      kind="empty"
      message="No videos found for current filters."
    />

    <div v-else class="catalog-grid">
      <section
        v-for="group in catalogStore.groupedVideos"
        :key="group.category"
        class="category-group"
      >
        <h3>{{ group.category }}</h3>
        <div class="video-grid">
          <VideoCard v-for="video in group.videos" :key="video.id" :video="video" />
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding-top: 1rem;
  padding-bottom: 2.5rem;
  display: grid;
  gap: 1.5rem;
}

.hero {
  border-radius: 14px;
  min-height: min(46vw, 460px);
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background-image: linear-gradient(120deg, rgba(20, 20, 20, 0.9), rgba(20, 20, 20, 0.25)),
    url("/static/_default_thumbnail.jpg");
  background-size: cover;
  background-position: center;
}

.hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 0.86) 0%,
    rgba(0, 0, 0, 0.38) 50%,
    rgba(0, 0, 0, 0.18) 100%
  );
}

.hero__content {
  position: relative;
  z-index: 1;
  max-width: min(560px, 90%);
  padding: clamp(1.2rem, 3vw, 2.2rem);
  display: grid;
  gap: 0.8rem;
}

.hero__description {
  margin: 0;
  color: var(--text-secondary);
  max-width: 55ch;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.hero-btn {
  border: 1px solid transparent;
  text-decoration: none;
  color: inherit;
  font-weight: 700;
  border-radius: 6px;
  padding: 0.55rem 1.05rem;
  cursor: pointer;
}

.hero-btn--primary {
  background: var(--text-primary);
  color: #111;
}

.hero-btn--ghost {
  background: rgba(109, 109, 110, 0.6);
  color: var(--text-primary);
  border-color: rgba(255, 255, 255, 0.18);
}

.page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 0.8rem;
}

.page__title {
  display: grid;
  gap: 0.1rem;
}

h1 {
  margin: 0;
  font-size: clamp(1.9rem, 6vw, 3.6rem);
  line-height: 1;
}

h2 {
  margin: 0.1rem 0 0;
  font-size: clamp(1.35rem, 2.2vw, 2rem);
  font-family: "Manrope", sans-serif;
  letter-spacing: 0.01em;
  font-weight: 800;
}

.eyebrow {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 0.68rem;
  color: var(--text-muted);
}

.search {
  display: grid;
  gap: 0.35rem;
  min-width: min(340px, 100%);
}

.search > span {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.search > input {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(22, 22, 22, 0.85);
  color: var(--text-primary);
  border-radius: 10px;
  height: 42px;
  padding: 0 0.75rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.chip {
  cursor: pointer;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-secondary);
  padding: 0.34rem 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.72rem;
  font-weight: 700;
}

.chip--active {
  border-color: rgba(229, 9, 20, 0.85);
  background: rgba(229, 9, 20, 0.27);
  color: var(--text-primary);
}

.catalog-grid {
  display: grid;
  gap: 1.3rem;
}

.category-group {
  display: grid;
  gap: 0.85rem;
}

.category-group > h3 {
  margin: 0;
  font-size: 1.75rem;
  line-height: 1;
}

.video-grid {
  display: flex;
  gap: 0.9rem;
  overflow-x: auto;
  padding-bottom: 0.4rem;
  scroll-snap-type: x mandatory;
}

.video-grid > * {
  scroll-snap-align: start;
}

.video-grid::-webkit-scrollbar {
  height: 8px;
}

.video-grid::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.24);
  border-radius: 999px;
}

@media (max-width: 780px) {
  .hero {
    min-height: 300px;
  }

  h1 {
    font-size: clamp(1.7rem, 8vw, 2.7rem);
  }

  .hero__description {
    font-size: 0.92rem;
  }
}
</style>
