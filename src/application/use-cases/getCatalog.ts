import type { VideoCatalog } from "@/domain/video";
import type { VideoRepository } from "@/application/ports/videoRepository";

export type GetCatalog = () => Promise<VideoCatalog>;

export function makeGetCatalog(repository: VideoRepository): GetCatalog {
  return async () => repository.getCatalog();
}
