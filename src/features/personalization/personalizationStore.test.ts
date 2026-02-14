import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { usePersonalizationStore } from "@/features/personalization/personalizationStore";

const VIDEO = {
  id: "Movies/Matrix.mp4",
  title: "Matrix",
  category: "Movies",
  thumbnailUrl: "/static/matrix.jpg",
  watchUrl: "/watch?v=Movies%2FMatrix.mp4"
};

describe("personalizationStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    window.localStorage.clear();
  });

  it("toggles my list entries", () => {
    const store = usePersonalizationStore();
    store.hydrate();

    store.toggleMyList(VIDEO);
    expect(store.isInMyList(VIDEO.id)).toBe(true);

    store.toggleMyList(VIDEO);
    expect(store.isInMyList(VIDEO.id)).toBe(false);
  });

  it("tracks continue watching progress", () => {
    const store = usePersonalizationStore();
    store.hydrate();

    store.recordProgress(VIDEO, 80, 400);
    const tracked = store.getContinueWatchingByVideoId(VIDEO.id);

    expect(tracked).not.toBeNull();
    expect(tracked?.progressPercent).toBe(20);

    store.recordProgress(VIDEO, 399, 400);
    expect(store.getContinueWatchingByVideoId(VIDEO.id)).toBeNull();
  });
});
