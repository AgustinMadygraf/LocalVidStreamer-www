import type { PersonalizationSnapshot } from "@/domain/personalization";

export interface PersonalizationRepository {
  readSnapshot(): PersonalizationSnapshot;
  writeSnapshot(snapshot: PersonalizationSnapshot): void;
}
