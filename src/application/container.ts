import type { PersonalizationRepository } from "@/application/ports/personalizationRepository";
import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import type { VideoRepository } from "@/application/ports/videoRepository";
import { makeGetCatalog } from "@/application/use-cases/getCatalog";
import { makeGetWatchDetails } from "@/application/use-cases/getWatchDetails";
import { makeGetWatchPlayback } from "@/application/use-cases/getWatchPlayback";
import { personalizationRepositoryBrowser } from "@/infrastructure/repositories/personalizationRepositoryBrowser";
import { videoRepositoryHttp } from "@/infrastructure/repositories/videoRepositoryHttp";
import { subtitleVerifierHttp } from "@/infrastructure/services/subtitleVerifierHttp";

export interface AppContainer {
  videoRepository: VideoRepository;
  subtitleVerifier: SubtitleVerifier;
  personalizationRepository: PersonalizationRepository;
  getCatalog: ReturnType<typeof makeGetCatalog>;
  getWatchDetails: ReturnType<typeof makeGetWatchDetails>;
  getWatchPlayback: ReturnType<typeof makeGetWatchPlayback>;
}

interface AppContainerDeps {
  videoRepository: VideoRepository;
  subtitleVerifier: SubtitleVerifier;
  personalizationRepository: PersonalizationRepository;
}

export function createAppContainer(deps: AppContainerDeps): AppContainer {
  return {
    videoRepository: deps.videoRepository,
    subtitleVerifier: deps.subtitleVerifier,
    personalizationRepository: deps.personalizationRepository,
    getCatalog: makeGetCatalog(deps.videoRepository),
    getWatchDetails: makeGetWatchDetails(deps.videoRepository),
    getWatchPlayback: makeGetWatchPlayback(
      deps.videoRepository,
      deps.subtitleVerifier
    )
  };
}

export const appContainer = createAppContainer({
  videoRepository: videoRepositoryHttp,
  subtitleVerifier: subtitleVerifierHttp,
  personalizationRepository: personalizationRepositoryBrowser
});
