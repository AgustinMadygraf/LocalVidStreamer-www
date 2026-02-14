import type { VideoCatalog, WatchDetails } from "@/domain/video";
import { getMockCatalog, getMockWatch } from "@/services/mockData";
import { toHttpErrorPayload } from "@/services/videoGatewayHttp";

interface FailurePayload {
  apiError: unknown;
  legacyError: unknown;
}

export function resolveCatalogFailure(errors: FailurePayload): VideoCatalog {
  if (canUseMockFallback()) {
    console.error(
      "[videoGateway] Failed to load catalog from both modern and legacy APIs. Falling back to mocks.",
      {
        apiError: toHttpErrorPayload(errors.apiError),
        legacyError: toHttpErrorPayload(errors.legacyError)
      }
    );
    return getMockCatalog();
  }

  throw new Error(
    "No se pudo cargar el catalogo desde API moderna ni legacy en entorno de produccion."
  );
}

export function resolveWatchFailure(
  videoId: string,
  errors: FailurePayload
): WatchDetails {
  if (canUseMockFallback()) {
    console.error(
      "[videoGateway] Failed to load watch details from both modern and legacy APIs. Falling back to mocks.",
      {
        videoId,
        apiError: toHttpErrorPayload(errors.apiError),
        legacyError: toHttpErrorPayload(errors.legacyError)
      }
    );
    return getMockWatch(videoId);
  }

  throw new Error(
    `No se pudo cargar el video ${videoId} desde API moderna ni legacy en entorno de produccion.`
  );
}

function canUseMockFallback(): boolean {
  return import.meta.env.MODE === "development" || import.meta.env.MODE === "test";
}
