import type { SubtitleStatus } from "@/domain/subtitle";
import { isTestMode, shouldUseDevLogs, toErrorMessage } from "@/utils/errors";

export async function verifySubtitleFile(src?: string): Promise<SubtitleStatus> {
  if (!src) {
    if (!isTestMode()) {
      console.warn("[subtitles] Verification skipped because subtitle source is missing.");
    }

    return {
      color: "orange",
      message: "Subtitulos no disponibles.",
      code: "missing"
    };
  }

  const isMkvSource = isMkvSubtitleSource(src);
  const decodedSrc = safeDecodeURIComponent(src);

  if (!isTestMode()) {
    console.info("[subtitles] Starting subtitle verification.", {
      src,
      decodedSrc,
      isMkvSource
    });
  }

  try {
    if (isMkvSource && shouldUseDevLogs()) {
      console.log("[subtitles][mkv] Verificando disponibilidad de subtitulos.", {
        src,
        flow: "MKV_EN_TO_ES_TRANSLATION_DEV"
      });
    }

    const response = await fetch(src);

    if (response.status === 404) {
      if (isMkvSource && !isTestMode()) {
        console.warn("[subtitles][mkv] Sidecar no encontrado (404).", {
          src,
          status: response.status,
          note: "Translation flow may still be in development on backend."
        });
      }

      return {
        color: "orange",
        message: "Subtitulos no disponibles.",
        code: "missing"
      };
    }

    if (!response.ok) {
      if (!isTestMode()) {
        console.warn(
          isMkvSource
            ? "[subtitles][mkv] Error al solicitar subtitulos."
            : "[subtitles] Subtitle fetch failed.",
          {
            src,
            status: response.status
          }
        );
      }
      return {
        color: "red",
        message: `No se pudieron cargar los subtitulos (estado ${response.status}).`,
        code: "error"
      };
    }

    const data = await response.text();

    if (data.trim().length === 0) {
      if (isMkvSource && !isTestMode()) {
        console.warn("[subtitles][mkv] Sidecar encontrado pero vacio.", {
          src
        });
      }

      return {
        color: "orange",
        message: "El archivo de subtitulos esta vacio.",
        code: "empty"
      };
    }

    if (isMkvSource && shouldUseDevLogs()) {
      console.log("[subtitles][mkv] Subtitulos validados correctamente.", {
        src,
        bytes: data.length
      });
    }

    return {
      color: "green",
      message: "Subtitulos cargados y validados.",
      code: "available"
    };
  } catch (error) {
    if (!isTestMode()) {
      console.error(
        isMkvSource
          ? "[subtitles][mkv] Fallo la validacion/carga de subtitulos."
          : "[subtitles] Subtitle validation failed.",
        {
          src,
          error: toErrorMessage(error)
        }
      );
    }
    return {
      color: "red",
      message: `Fallo la validacion de subtitulos: ${toErrorMessage(error)}`,
      code: "error"
    };
  }
}

function isMkvSubtitleSource(src: string): boolean {
  return safeDecodeURIComponent(src).toLowerCase().endsWith(".mkv");
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
