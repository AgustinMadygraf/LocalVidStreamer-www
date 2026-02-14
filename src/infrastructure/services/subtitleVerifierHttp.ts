import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import { verifySubtitleFile } from "@/services/subtitles";

export const subtitleVerifierHttp: SubtitleVerifier = {
  verify(src?: string) {
    return verifySubtitleFile(src);
  }
};
