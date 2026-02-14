import { describe, expect, it } from "vitest";
import {
  createContinueWatchingItem,
  createMyListItem,
  sortByMostRecent
} from "@/features/personalization/personalization.domain";

const VIDEO = {
  id: "Movies/Matrix.mp4",
  title: "Matrix",
  category: "Movies",
  thumbnailUrl: "/static/matrix.jpg",
  watchUrl: "/watch?v=Movies%2FMatrix.mp4"
};

describe("personalization domain", () => {
  it("creates a my list item with timestamp", () => {
    const fixed = new Date("2026-02-14T00:00:00.000Z");
    const item = createMyListItem(VIDEO, fixed);

    expect(item.id).toBe(VIDEO.id);
    expect(item.addedAt).toBe("2026-02-14T00:00:00.000Z");
  });

  it("returns continue watching item when progress is valid", () => {
    const fixed = new Date("2026-02-14T00:00:00.000Z");
    const item = createContinueWatchingItem(VIDEO, 120, 360, fixed);

    expect(item).not.toBeNull();
    expect(item?.progressPercent).toBe(33);
    expect(item?.updatedAt).toBe("2026-02-14T00:00:00.000Z");
  });

  it("drops continue watching item when video is completed", () => {
    const item = createContinueWatchingItem(VIDEO, 359, 360);
    expect(item).toBeNull();
  });

  it("sorts by most recent updatedAt first", () => {
    const items = sortByMostRecent([
      { updatedAt: "2026-02-14T01:00:00.000Z", id: "a" },
      { updatedAt: "2026-02-14T03:00:00.000Z", id: "b" },
      { updatedAt: "2026-02-14T02:00:00.000Z", id: "c" }
    ]);

    expect(items.map((item) => item.id)).toEqual(["b", "c", "a"]);
  });
});
