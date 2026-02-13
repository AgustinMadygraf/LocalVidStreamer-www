import { describe, expect, it, vi } from "vitest";
import { makeGetCatalog } from "@/application/use-cases/getCatalog";
import type { VideoRepository } from "@/application/ports/videoRepository";
import type { VideoCatalog } from "@/domain/video";

describe("makeGetCatalog", () => {
  it("delegates retrieval to repository", async () => {
    const expected: VideoCatalog = {
      selectedCategory: "all",
      categories: ["General"],
      videos: []
    };
    const repository: VideoRepository = {
      getCatalog: vi.fn().mockResolvedValue(expected),
      getWatchDetails: vi.fn()
    };

    const useCase = makeGetCatalog(repository);
    const result = await useCase();

    expect(repository.getCatalog).toHaveBeenCalledTimes(1);
    expect(result).toEqual(expected);
  });
});
