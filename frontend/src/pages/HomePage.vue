<script setup lang="ts">
import { onMounted } from "vue";
import StatusBox from "@/components/StatusBox.vue";
import VideoCard from "@/components/VideoCard.vue";
import { useCatalogStore } from "@/stores/catalogStore";

const catalogStore = useCatalogStore();

onMounted(async () => {
  await catalogStore.load();
});
</script>

<template>
  <section class="container page">
    <header class="page__header">
      <div>
        <p class="eyebrow">Video Catalog</p>
        <h1>Library</h1>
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
        <h2>{{ group.category }}</h2>
        <div class="video-grid">
          <VideoCard v-for="video in group.videos" :key="video.id" :video="video" />
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.page {
  padding-top: 1.25rem;
  padding-bottom: 2rem;
  display: grid;
  gap: 1.2rem;
}

.page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 1rem;
}

h1 {
  margin: 0.2rem 0 0;
  font-size: clamp(1.45rem, 2vw, 2rem);
}

.eyebrow {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.72rem;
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
  border: 1px solid var(--surface-600);
  background: var(--surface-800);
  color: var(--text-primary);
  border-radius: 10px;
  height: 40px;
  padding: 0 0.75rem;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.chip {
  cursor: pointer;
  border-radius: 999px;
  border: 1px solid var(--surface-600);
  background: var(--surface-800);
  color: var(--text-secondary);
  padding: 0.4rem 0.72rem;
}

.chip--active {
  border-color: color-mix(in srgb, var(--brand) 65%, transparent);
  background: color-mix(in srgb, var(--brand) 22%, var(--surface-800));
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

.category-group > h2 {
  margin: 0;
  font-size: 1.1rem;
}

.video-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
}
</style>
