import { beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import type { VideoSummary, WatchDetails } from "@/domain/video";
import WatchPage from "@/features/watch/WatchPage.vue";

const mocked = vi.hoisted(() => {
  const relatedVideos: VideoSummary[] = [
    {
      id: "Movies/Matrix.mp4",
      title: "Matrix.mp4",
      category: "Movies",
      thumbnailUrl: "/static/matrix.jpg",
      watchUrl: "/watch?v=Movies%2FMatrix.mp4"
    }
  ];

  const details: WatchDetails = {
    id: "Movies/Alien_1979.mkv",
    title: "Alien_1979_1080p_x264.mkv",
    videoUrl: "/video/Movies/Alien_1979.mkv",
    subtitleUrl: "/subtitles/Movies/Alien_1979.mkv",
    extension: "MKV",
    related: relatedVideos
  };

  return {
    watchStore: {
      loading: false,
      error: null as string | null,
      details,
      subtitleStatus: {
        color: "green" as const,
        message: "Subtitulos cargados y validados.",
        code: "available" as const
      },
      relatedVideos,
      load: vi.fn(async () => {})
    },
    personalizationStore: {
      hydrate: vi.fn(),
      isInMyList: vi.fn(() => false),
      toggleMyList: vi.fn(),
      addToMyList: vi.fn(),
      getContinueWatchingByVideoId: vi.fn(() => null),
      recordProgress: vi.fn(),
      clearProgress: vi.fn()
    },
    socialActions: {
      hydrate: vi.fn(),
      isLiked: false,
      shareCount: 2,
      isSubscribed: false,
      shareFeedback: "",
      toggleLike: vi.fn(),
      toggleSubscribe: vi.fn(),
      shareCurrentVideo: vi.fn(),
      resetShareFeedback: vi.fn()
    }
  };
});

vi.mock("@/features/watch/watchStore", () => ({
  useWatchStore: () => mocked.watchStore
}));

vi.mock("@/features/personalization/personalizationStore", () => ({
  usePersonalizationStore: () => mocked.personalizationStore
}));

vi.mock("@/features/watch/useWatchSocialActions", () => ({
  useWatchSocialActions: () => mocked.socialActions
}));

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/watch",
        component: WatchPage
      }
    ]
  });
}

describe("WatchPage", () => {
  beforeEach(() => {
    mocked.watchStore.loading = false;
    mocked.watchStore.error = null;
    mocked.watchStore.load.mockClear();
    mocked.personalizationStore.hydrate.mockClear();
    mocked.socialActions.hydrate.mockClear();
  });

  it("renders cleaned title, details accordion and related list", async () => {
    const router = makeRouter();
    await router.push("/watch?v=Movies%2FAlien_1979.mkv");
    await router.isReady();

    const wrapper = mount(WatchPage, {
      global: {
        plugins: [router],
        stubs: {
          VideoCard: {
            props: ["video"],
            template: "<article class='related-card-stub'>{{ video.id }}</article>"
          },
          SubtitleStatus: {
            template: "<div class='subtitle-status-stub'></div>"
          },
          StatusBox: {
            template: "<div class='status-box-stub'></div>"
          }
        }
      }
    });

    await Promise.resolve();

    expect(wrapper.get(".watch-main__title").text()).toBe("Alien 1979");
    expect(wrapper.find("details.watch-details").exists()).toBe(true);
    expect(wrapper.findAll(".related-card-stub")).toHaveLength(1);
    expect(mocked.watchStore.load).toHaveBeenCalledWith("Movies/Alien_1979.mkv");
  });

  it("shows loading skeleton while watch data is loading", async () => {
    mocked.watchStore.loading = true;

    const router = makeRouter();
    await router.push("/watch?v=Movies%2FAlien_1979.mkv");
    await router.isReady();

    const wrapper = mount(WatchPage, {
      global: {
        plugins: [router],
        stubs: {
          VideoCard: true,
          SubtitleStatus: true,
          StatusBox: true
        }
      }
    });

    expect(wrapper.find(".watch-skeleton").exists()).toBe(true);
  });
});
