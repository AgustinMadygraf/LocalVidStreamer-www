import type { VideoSummary } from "@/domain/video";

export interface CatalogFilters {
  activeCategory: string;
  searchTerm: string;
}

export function filterVideos(
  videos: VideoSummary[],
  filters: CatalogFilters
): VideoSummary[] {
  const normalizedSearch = filters.searchTerm.trim().toLowerCase();

  return videos.filter((video) => {
    const byCategory =
      filters.activeCategory === "all" || video.category === filters.activeCategory;
    const bySearch =
      normalizedSearch.length === 0 ||
      video.title.toLowerCase().includes(normalizedSearch);

    return byCategory && bySearch;
  });
}

export function groupVideosByCategory(
  videos: VideoSummary[]
): Array<{ category: string; videos: VideoSummary[] }> {
  const groups = new Map<string, VideoSummary[]>();

  videos.forEach((video) => {
    const existing = groups.get(video.category);

    if (existing) {
      existing.push(video);
      return;
    }

    groups.set(video.category, [video]);
  });

  return Array.from(groups.entries()).map(([category, grouped]) => ({
    category,
    videos: grouped
  }));
}

export function buildCategoryList(dynamicCategories: string[]): string[] {
  return ["all", ...dynamicCategories];
}

export function normalizeActiveCategory(
  selectedCategory: string,
  availableCategories: string[]
): string {
  if (selectedCategory === "all") {
    return "all";
  }

  if (availableCategories.includes(selectedCategory)) {
    return selectedCategory;
  }

  return "all";
}
