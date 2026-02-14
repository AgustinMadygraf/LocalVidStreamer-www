import type { WatchDetails } from "@/domain/video";
import type { VideoRepository } from "@/application/ports/videoRepository";

export type GetWatchDetails = (videoId: string) => Promise<WatchDetails>;

export function makeGetWatchDetails(
  repository: VideoRepository
): GetWatchDetails {
  return async (videoId: string) => repository.getWatchDetails(videoId);
}
