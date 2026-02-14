import type { SubtitleStatus } from "@/features/watch/subtitle.domain";
import { isTestMode, toErrorMessage } from "@/utils/errors";

export async function verifySubtitleFile(src?: string): Promise<SubtitleStatus> {
  if (!src) {
    return {
      color: "orange",
      message: "Subtitulos no disponibles.",
      code: "missing"
    };
  }

  try {
    const response = await fetch(src);

    if (response.status === 404) {
      return {
        color: "orange",
        message: "Subtitulos no disponibles.",
        code: "missing"
      };
    }

    if (!response.ok) {
      if (!isTestMode()) {
        console.warn("[subtitles] Subtitle fetch failed.", {
          src,
          status: response.status
        });
      }
      return {
        color: "red",
        message: `No se pudieron cargar los subtitulos (estado ${response.status}).`,
        code: "error"
      };
    }

    const data = await response.text();

    if (data.trim().length === 0) {
      return {
        color: "orange",
        message: "El archivo de subtitulos esta vacio.",
        code: "empty"
      };
    }

    return {
      color: "green",
      message: "Subtitulos cargados y validados.",
      code: "available"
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
      message: `Fallo la validacion de subtitulos: ${toErrorMessage(error)}`,
      code: "error"
    };
  }
}
