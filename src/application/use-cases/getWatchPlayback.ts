import type { SubtitleStatus } from "@/features/watch/subtitle.domain";
import type { WatchDetails } from "@/domain/video";
import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import type { VideoRepository } from "@/application/ports/videoRepository";

export interface WatchPlayback {
  details: WatchDetails;
  subtitleStatus: SubtitleStatus;
}

export type GetWatchPlayback = (videoId: string) => Promise<WatchPlayback>;

export function makeGetWatchPlayback(
  repository: VideoRepository,
  subtitleVerifier: SubtitleVerifier
): GetWatchPlayback {
  return async (videoId: string) => {
    const details = await repository.getWatchDetails(videoId);
    const subtitleStatus = await subtitleVerifier.verify(details.subtitleUrl);

    return {
      details,
      subtitleStatus
    };
  };
}
