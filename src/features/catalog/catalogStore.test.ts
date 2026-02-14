import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import type { AppContainer } from "@/application/container";
import { resetAppContainer, setAppContainer } from "@/application/runtimeContainer";
import { useCatalogStore } from "@/features/catalog/catalogStore";

function createMockContainer(
  overrides: Partial<AppContainer> = {}
): AppContainer {
  const fallback = {
    id: "demo.mp4",
    title: "Demo",
    videoUrl: "/videos/demo.mp4",
    extension: "MP4",
    related: []
  };

  return {
    videoRepository: {
      getCatalog: vi.fn(),
      getWatchDetails: vi.fn()
    },
    subtitleVerifier: {
      verify: vi.fn()
    },
    personalizationRepository: {
      readSnapshot: vi.fn().mockReturnValue({
        myList: [],
        continueWatching: []
      }),
      writeSnapshot: vi.fn()
    },
    getCatalog: vi.fn().mockResolvedValue({
      selectedCategory: "General",
      categories: ["General", "Subtitles"],
      videos: [
        {
          id: "a.mp4",
          title: "Alpha Intro",
          category: "General",
          thumbnailUrl: "/thumb/a.jpg",
          watchUrl: "/watch?v=a.mp4"
        },
        {
          id: "b.mp4",
          title: "Beta",
          category: "Subtitles",
          thumbnailUrl: "/thumb/b.jpg",
          watchUrl: "/watch?v=b.mp4"
        }
      ]
    }),
    getWatchDetails: vi.fn().mockResolvedValue(fallback),
    getWatchPlayback: vi.fn().mockResolvedValue({
      details: fallback,
      subtitleStatus: { color: "green", message: "ok" }
    }),
    ...overrides
  } as AppContainer;
}

describe("catalogStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    resetAppContainer();
  });

  it("loads catalog and applies normalized selected category", async () => {
    const mockContainer = createMockContainer();
    setAppContainer(mockContainer);
    const store = useCatalogStore();

    await store.load();

    expect(mockContainer.getCatalog).toHaveBeenCalledTimes(1);
    expect(store.catalog?.videos).toHaveLength(2);
    expect(store.activeCategory).toBe("General");
    expect(store.categories).toEqual(["all", "General", "Subtitles"]);
  });

  it("sets error when loading fails", async () => {
    const mockContainer = createMockContainer({
      getCatalog: vi.fn().mockRejectedValue(new Error("catalog failed"))
    });
    setAppContainer(mockContainer);
    const store = useCatalogStore();

    await store.load();

    expect(store.error).toBe("catalog failed");
    expect(store.loading).toBe(false);
  });

  it("filters videos by category and search term", async () => {
    const mockContainer = createMockContainer();
    setAppContainer(mockContainer);
    const store = useCatalogStore();

    await store.load();
    store.setCategory("General");
    store.setSearchTerm("intro");

    expect(store.filteredVideos.map((video) => video.id)).toEqual(["a.mp4"]);
  });
});
