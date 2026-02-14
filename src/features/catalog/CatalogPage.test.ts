import { beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import type { VideoSummary } from "@/domain/video";
import CatalogPage from "@/features/catalog/CatalogPage.vue";

const mocked = vi.hoisted(() => {
  return {
    videos: [
      {
        id: "Movies/Alien_1979.mp4",
        title: "Alien_1979.mp4",
        category: "Movies",
        thumbnailUrl: "/static/alien.jpg",
        watchUrl: "/watch?v=Movies%2FAlien_1979.mp4",
        durationLabel: "02:14"
      },
      {
        id: "Movies/Matrix.mp4",
        title: "Matrix.mp4",
        category: "Movies",
        thumbnailUrl: "/static/matrix.jpg",
        watchUrl: "/watch?v=Movies%2FMatrix.mp4"
      }
    ] as VideoSummary[],
    catalogStore: {
      loading: false,
      error: null as string | null,
      searchTerm: "",
      activeCategory: "all",
      categories: ["all", "movies"],
      filteredVideos: [] as VideoSummary[],
      load: vi.fn(async () => {}),
      setCategory: vi.fn(),
      setSearchTerm: vi.fn()
    },
    personalizationStore: {
      myListVideos: [] as VideoSummary[],
      continueWatchingItems: [] as Array<
        VideoSummary & { positionSeconds: number; durationSeconds: number; progressPercent: number; updatedAt: string }
      >,
      hydrate: vi.fn(),
      isInMyList: vi.fn(() => false),
      toggleMyList: vi.fn(),
      addToMyList: vi.fn()
    },
    searchSync: {
      onSearchInput: vi.fn(),
      syncSearchFromRoute: vi.fn()
    }
  };
});

vi.mock("@/features/catalog/catalogStore", () => ({
  useCatalogStore: () => mocked.catalogStore
}));

vi.mock("@/features/personalization/personalizationStore", () => ({
  usePersonalizationStore: () => mocked.personalizationStore
}));

vi.mock("@/features/catalog/useCatalogSearchSync", () => ({
  useCatalogSearchSync: () => mocked.searchSync
}));

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/",
        component: CatalogPage
      }
    ]
  });
}

describe("CatalogPage", () => {
  beforeEach(() => {
    mocked.catalogStore.filteredVideos = [...mocked.videos];
    mocked.catalogStore.loading = false;
    mocked.catalogStore.error = null;
    mocked.catalogStore.activeCategory = "all";
    mocked.personalizationStore.myListVideos = [];
    mocked.personalizationStore.continueWatchingItems = [];

    mocked.catalogStore.load.mockClear();
    mocked.catalogStore.setCategory.mockClear();
    mocked.personalizationStore.hydrate.mockClear();
    mocked.searchSync.syncSearchFromRoute.mockClear();
  });

  it("does not render local search input and renders video cards", async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(CatalogPage, {
      global: {
        plugins: [router],
        stubs: {
          VideoCard: {
            props: ["video"],
            template: "<article class='video-card-stub'>{{ video.title }}</article>"
          },
          StatusBox: {
            template: "<div class='status-box-stub'></div>"
          }
        }
      }
    });

    await Promise.resolve();

    expect(wrapper.find("#catalog-search").exists()).toBe(false);
    expect(wrapper.findAll(".video-card-stub")).toHaveLength(2);
    expect(mocked.searchSync.syncSearchFromRoute).toHaveBeenCalledTimes(1);
    expect(mocked.personalizationStore.hydrate).toHaveBeenCalledTimes(1);
  });

  it("applies category filter through chip button click", async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(CatalogPage, {
      global: {
        plugins: [router],
        stubs: {
          VideoCard: {
            props: ["video"],
            template: "<article class='video-card-stub'>{{ video.title }}</article>"
          },
          StatusBox: {
            template: "<div class='status-box-stub'></div>"
          }
        }
      }
    });

    const chipButtons = wrapper.findAll(".feed-chips .btn");
    await chipButtons[1]?.trigger("click");

    expect(mocked.catalogStore.setCategory).toHaveBeenCalledWith("movies");
  });
});
