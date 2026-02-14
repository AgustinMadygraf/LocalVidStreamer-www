import type { SubtitleStatus } from "@/domain/subtitle";

export interface SubtitleVerifier {
  verify(src?: string): Promise<SubtitleStatus>;
}
