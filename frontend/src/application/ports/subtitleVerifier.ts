import type { SubtitleStatus } from "@/features/watch/subtitle.domain";

export interface SubtitleVerifier {
  verify(src?: string): Promise<SubtitleStatus>;
}
