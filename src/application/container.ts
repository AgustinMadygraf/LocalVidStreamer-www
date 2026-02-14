import type { SubtitleVerifier } from "@/application/ports/subtitleVerifier";
import type { VideoRepository } from "@/application/ports/videoRepository";
import { makeGetCatalog } from "@/application/use-cases/getCatalog";
import { makeGetWatchDetails } from "@/application/use-cases/getWatchDetails";
import { makeGetWatchPlayback } from "@/application/use-cases/getWatchPlayback";
import { videoRepositoryHttp } from "@/infrastructure/repositories/videoRepositoryHttp";
import { subtitleVerifierHttp } from "@/infrastructure/services/subtitleVerifierHttp";

export interface AppContainer {
  videoRepository: VideoRepository;
  subtitleVerifier: SubtitleVerifier;
  getCatalog: ReturnType<typeof makeGetCatalog>;
  getWatchDetails: ReturnType<typeof makeGetWatchDetails>;
  getWatchPlayback: ReturnType<typeof makeGetWatchPlayback>;
}

interface AppContainerDeps {
  videoRepository: VideoRepository;
  subtitleVerifier: SubtitleVerifier;
}

export function createAppContainer(deps: AppContainerDeps): AppContainer {
  return {
    videoRepository: deps.videoRepository,
    subtitleVerifier: deps.subtitleVerifier,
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
  subtitleVerifier: subtitleVerifierHttp
});
