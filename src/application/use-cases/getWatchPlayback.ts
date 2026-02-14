import type { SubtitleStatus } from "@/domain/subtitle";
import type { WatchDetails } from "@/domain/video";
import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import type { VideoRepository } from "@/application/ports/videoRepository";
import { isTestMode, shouldUseDevLogs, toErrorMessage } from "@/utils/errors";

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
    if (!isTestMode()) {
      console.info("[watchPlayback] Starting playback load.", {
        videoId
      });
    }

    let details: WatchDetails;

    try {
      details = await repository.getWatchDetails(videoId);
    } catch (error) {
      if (!isTestMode()) {
        console.error("[watchPlayback] Failed to load watch details.", {
          videoId,
          error: toErrorMessage(error)
        });
      }
      throw error;
    }

    if (!isTestMode()) {
      const isMkv = details.id.toLowerCase().endsWith(".mkv");

      if (shouldUseDevLogs()) {
        console.log("[watchPlayback] Watch details loaded.", {
          id: details.id,
          extension: details.extension,
          hasSubtitleUrl: Boolean(details.subtitleUrl)
        });
      }

      if (isMkv) {
        console.info(
          "[watchPlayback][mkv] MKV flow detected. EN->ES subtitle translation is expected from backend when available.",
          {
            id: details.id,
            subtitleUrl: details.subtitleUrl ?? null
          }
        );
      }
    }

    let subtitleStatus: SubtitleStatus;

    try {
      subtitleStatus = await subtitleVerifier.verify(details.subtitleUrl);
    } catch (error) {
      if (!isTestMode()) {
        console.error("[watchPlayback] Subtitle verification crashed.", {
          id: details.id,
          subtitleUrl: details.subtitleUrl ?? null,
          error: toErrorMessage(error)
        });
      }
      throw error;
    }

    if (!isTestMode()) {
      if (subtitleStatus.code === "available") {
        console.info("[watchPlayback] Subtitle verification completed.", {
          id: details.id,
          code: subtitleStatus.code
        });
      } else if (subtitleStatus.code === "error") {
        console.error("[watchPlayback] Subtitle verification returned error.", {
          id: details.id,
          code: subtitleStatus.code,
          message: subtitleStatus.message
        });
      } else {
        console.warn("[watchPlayback] Subtitle verification returned non-ready status.", {
          id: details.id,
          code: subtitleStatus.code ?? "unknown",
          message: subtitleStatus.message
        });
      }
    }

    return {
      details,
      subtitleStatus
    };
  };
}
