import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import { verifySubtitleFile } from "@/services/subtitles";
import { isTestMode, shouldUseDevLogs, toErrorMessage } from "@/utils/errors";

export const subtitleVerifierHttp: SubtitleVerifier = {
  async verify(src?: string) {
    if (!isTestMode()) {
      console.info("[subtitleVerifier] Starting subtitle verification request.", {
        src: src ?? null
      });
    }

    try {
      const status = await verifySubtitleFile(src);

      if (!isTestMode()) {
        if (status.code === "available") {
          if (shouldUseDevLogs()) {
            console.log("[subtitleVerifier] Subtitle verification OK.", {
              src: src ?? null,
              code: status.code
            });
          }
        } else if (status.code === "error") {
          console.error("[subtitleVerifier] Subtitle verification returned error status.", {
            src: src ?? null,
            code: status.code,
            message: status.message
          });
        } else {
          console.warn("[subtitleVerifier] Subtitle verification returned warning status.", {
            src: src ?? null,
            code: status.code ?? "unknown",
            message: status.message
          });
        }
      }

      return status;
    } catch (error) {
      if (!isTestMode()) {
        console.error("[subtitleVerifier] Subtitle verification threw an exception.", {
          src: src ?? null,
          error: toErrorMessage(error)
        });
      }

      throw error;
    }
  }
};
