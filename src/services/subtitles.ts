import type { SubtitleStatus } from "@/features/watch/subtitle.domain";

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
    return {
      color: "red",
      message: `Subtitle validation failed: ${toMessage(error)}`
    };
  }
}

function toMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
