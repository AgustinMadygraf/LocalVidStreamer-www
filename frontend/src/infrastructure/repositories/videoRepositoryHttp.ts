import type { VideoRepository } from "@/application/ports/videoRepository";
import { loadCatalog, loadWatchDetails } from "@/services/videoGateway";

export const videoRepositoryHttp: VideoRepository = {
  getCatalog() {
    return loadCatalog();
  },
  getWatchDetails(videoId: string) {
    return loadWatchDetails(videoId);
  }
};
