import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { VideoCatalog } from "@/domain/video";
import { getAppContainer } from "@/application/runtimeContainer";
import {
  buildCategoryList,
  filterVideos,
  groupVideosByCategory,
  normalizeActiveCategory
} from "@/features/catalog/catalog.domain";

export const useCatalogStore = defineStore("catalog", () => {
  const catalog = ref<VideoCatalog | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const searchTerm = ref("");
  const activeCategory = ref("all");

  const categories = computed(() => {
    const dynamicCategories = catalog.value?.categories ?? [];
    return buildCategoryList(dynamicCategories);
  });

  const filteredVideos = computed(() => {
    const videos = catalog.value?.videos ?? [];
    return filterVideos(videos, {
      activeCategory: activeCategory.value,
      searchTerm: searchTerm.value
    });
  });

  const groupedVideos = computed(() => {
    return groupVideosByCategory(filteredVideos.value);
  });

  async function load(): Promise<void> {
    loading.value = true;
    error.value = null;

    try {
      const nextCatalog = await getAppContainer().getCatalog();
      catalog.value = nextCatalog;
      activeCategory.value = normalizeActiveCategory(
        nextCatalog.selectedCategory || "all",
        nextCatalog.categories
      );
    } catch (fetchError) {
      error.value = toMessage(fetchError);
    } finally {
      loading.value = false;
    }
  }

  function setSearchTerm(value: string): void {
    searchTerm.value = value;
  }

  function setCategory(value: string): void {
    activeCategory.value = value;
  }

  return {
    catalog,
    loading,
    error,
    searchTerm,
    activeCategory,
    categories,
    filteredVideos,
    groupedVideos,
    load,
    setSearchTerm,
    setCategory
  };
});

function toMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
