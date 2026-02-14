import { describe, expect, it, vi } from "vitest";
import { makeGetWatchDetails } from "@/application/use-cases/getWatchDetails";
import type { VideoRepository } from "@/application/ports/videoRepository";
import type { WatchDetails } from "@/domain/video";

describe("makeGetWatchDetails", () => {
  it("delegates retrieval to repository with video id", async () => {
    const expected: WatchDetails = {
      id: "demo.mp4",
      title: "Demo",
      videoUrl: "/videos/demo.mp4",
      extension: "MP4",
      related: []
    };
    const repository: VideoRepository = {
      getCatalog: vi.fn(),
      getWatchDetails: vi.fn().mockResolvedValue(expected)
    };

    const useCase = makeGetWatchDetails(repository);
    const result = await useCase("demo.mp4");

    expect(repository.getWatchDetails).toHaveBeenCalledWith("demo.mp4");
    expect(repository.getWatchDetails).toHaveBeenCalledTimes(1);
    expect(result).toEqual(expected);
  });
});
