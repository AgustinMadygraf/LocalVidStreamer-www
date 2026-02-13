import type { VideoCatalog, WatchDetails } from "@/domain/video";

export interface VideoRepository {
  getCatalog(): Promise<VideoCatalog>;
  getWatchDetails(videoId: string): Promise<WatchDetails>;
}
