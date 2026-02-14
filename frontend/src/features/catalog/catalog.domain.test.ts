import { describe, expect, it } from "vitest";
import {
  buildCategoryList,
  filterVideos,
  groupVideosByCategory,
  normalizeActiveCategory
} from "@/features/catalog/catalog.domain";
import type { VideoSummary } from "@/domain/video";

const FIXTURES: VideoSummary[] = [
  {
    id: "a.mp4",
    title: "Alpha Intro",
    category: "General",
    thumbnailUrl: "/thumb/a.jpg",
    watchUrl: "/watch?v=a.mp4"
  },
  {
    id: "b.mp4",
    title: "Beta Subtitle Tips",
    category: "Subtitles",
    thumbnailUrl: "/thumb/b.jpg",
    watchUrl: "/watch?v=b.mp4"
  },
  {
    id: "c.mp4",
    title: "Gamma Intro",
    category: "General",
    thumbnailUrl: "/thumb/c.jpg",
    watchUrl: "/watch?v=c.mp4"
  }
];

describe("catalog domain rules", () => {
  it("filters by category and search term", () => {
    const result = filterVideos(FIXTURES, {
      activeCategory: "General",
      searchTerm: "intro"
    });

    expect(result).toHaveLength(2);
    expect(result.map((video) => video.id)).toEqual(["a.mp4", "c.mp4"]);
  });

  it("groups videos by category preserving insertion order", () => {
    const result = groupVideosByCategory(FIXTURES);

    expect(result.map((group) => group.category)).toEqual(["General", "Subtitles"]);
    expect(result[0]?.videos).toHaveLength(2);
  });

  it("builds category list with all first", () => {
    expect(buildCategoryList(["General", "Subtitles"])).toEqual([
      "all",
      "General",
      "Subtitles"
    ]);
  });

  it("normalizes unavailable category to all", () => {
    expect(normalizeActiveCategory("Unknown", ["General"])).toBe("all");
  });
});
