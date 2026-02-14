import type { SubtitleStatus } from "@/features/watch/subtitle.domain";
import { isTestMode, toErrorMessage } from "@/utils/errors";

export async function verifySubtitleFile(src?: string): Promise<SubtitleStatus> {
  if (!src) {
    return {
      color: "orange",
      message: "No subtitle file configured."
    };
  }

  try {
    const response = await fetch(src);

    if (!response.ok) {
      if (!isTestMode()) {
        console.warn("[subtitles] Subtitle fetch failed.", {
          src,
          status: response.status
        });
      }
      return {
        color: "red",
        message: `Subtitle fetch failed with status ${response.status}.`
      };
    }

    const data = await response.text();

    if (data.trim().length === 0) {
      return {
        color: "orange",
        message: "Subtitle file is empty."
      };
    }

    return {
      color: "green",
      message: "Subtitles loaded and validated."
    };
  } catch (error) {
    if (!isTestMode()) {
      console.error("[subtitles] Subtitle validation failed.", {
        src,
        error: toErrorMessage(error)
      });
    }
    return {
      color: "red",
      message: `Subtitle validation failed: ${toErrorMessage(error)}`
    };
  }
}
