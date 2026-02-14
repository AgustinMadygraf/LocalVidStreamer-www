import { describe, expect, it, vi } from "vitest";
import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import type { VideoRepository } from "@/application/ports/videoRepository";
import { makeGetWatchPlayback } from "@/application/use-cases/getWatchPlayback";

describe("makeGetWatchPlayback", () => {
  it("loads watch details and verifies subtitles", async () => {
    const repository: VideoRepository = {
      getCatalog: vi.fn(),
      getWatchDetails: vi.fn().mockResolvedValue({
        id: "demo.mp4",
        title: "Demo",
        videoUrl: "/videos/demo.mp4",
        subtitleUrl: "/subs/demo.vtt",
        extension: "MP4",
        related: []
      })
    };
    const subtitleVerifier: SubtitleVerifier = {
      verify: vi.fn().mockResolvedValue({
        color: "green",
        message: "ok"
      })
    };

    const useCase = makeGetWatchPlayback(repository, subtitleVerifier);
    const result = await useCase("demo.mp4");

    expect(repository.getWatchDetails).toHaveBeenCalledWith("demo.mp4");
    expect(subtitleVerifier.verify).toHaveBeenCalledWith("/subs/demo.vtt");
    expect(result.subtitleStatus.color).toBe("green");
    expect(result.details.id).toBe("demo.mp4");
  });
});
