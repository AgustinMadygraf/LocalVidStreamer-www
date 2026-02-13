import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { VideoCatalog, VideoSummary } from "@/domain/video";
import { loadCatalog } from "@/services/videoGateway";

export const useCatalogStore = defineStore("catalog", () => {
  const catalog = ref<VideoCatalog | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const searchTerm = ref("");
  const activeCategory = ref("all");

  const categories = computed(() => {
    const dynamicCategories = catalog.value?.categories ?? [];
    return ["all", ...dynamicCategories];
  });

  const filteredVideos = computed(() => {
    const videos = catalog.value?.videos ?? [];
    const normalizedSearch = searchTerm.value.trim().toLowerCase();

    return videos.filter((video) => {
      const byCategory =
        activeCategory.value === "all" || video.category === activeCategory.value;
      const bySearch =
        normalizedSearch.length === 0 ||
        video.title.toLowerCase().includes(normalizedSearch);

      return byCategory && bySearch;
    });
  });

  const groupedVideos = computed(() => {
    const groups = new Map<string, VideoSummary[]>();

    filteredVideos.value.forEach((video) => {
      const existing = groups.get(video.category);

      if (existing) {
        existing.push(video);
        return;
      }

      groups.set(video.category, [video]);
    });

    return Array.from(groups.entries()).map(([category, videos]) => ({
      category,
      videos
    }));
  });

  async function load(): Promise<void> {
    loading.value = true;
    error.value = null;

    try {
      const nextCatalog = await loadCatalog();
      catalog.value = nextCatalog;
      activeCategory.value = nextCatalog.selectedCategory || "all";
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
