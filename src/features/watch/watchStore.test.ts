import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import type { AppContainer } from "@/application/container";
import { resetAppContainer, setAppContainer } from "@/application/runtimeContainer";
import { useWatchStore } from "@/features/watch/watchStore";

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
      selectedCategory: "all",
      categories: [],
      videos: []
    }),
    getWatchDetails: vi.fn().mockResolvedValue(fallback),
    getWatchPlayback: vi.fn().mockResolvedValue({
      details: fallback,
      subtitleStatus: { color: "green", message: "Subtitulos cargados." }
    }),
    ...overrides
  } as AppContainer;
}

describe("watchStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    resetAppContainer();
  });

  it("loads playback and subtitle status", async () => {
    const mockContainer = createMockContainer();
    setAppContainer(mockContainer);
    const store = useWatchStore();

    await store.load("demo.mp4");

    expect(mockContainer.getWatchPlayback).toHaveBeenCalledWith("demo.mp4");
    expect(store.details?.id).toBe("demo.mp4");
    expect(store.subtitleStatus.color).toBe("green");
    expect(store.error).toBeNull();
  });

  it("sets fallback error status when playback fails", async () => {
    const mockContainer = createMockContainer({
      getWatchPlayback: vi.fn().mockRejectedValue(new Error("watch failed"))
    });
    setAppContainer(mockContainer);
    const store = useWatchStore();

    await store.load("demo.mp4");

    expect(store.error).toBe("watch failed");
    expect(store.details).toBeNull();
    expect(store.subtitleStatus.color).toBe("red");
  });

  it("returns validation error when video id is missing", async () => {
    const mockContainer = createMockContainer();
    setAppContainer(mockContainer);
    const store = useWatchStore();

    await store.load("");

    expect(mockContainer.getWatchPlayback).not.toHaveBeenCalled();
    expect(store.loading).toBe(false);
    expect(store.details).toBeNull();
    expect(store.error).toBe("Falta el id del video. Se esperaba el parametro ?v=<video-id>.");
    expect(store.subtitleStatus.color).toBe("orange");
  });
});
