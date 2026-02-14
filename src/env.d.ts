/// <reference types="vite/client" />

import type { AppBootstrapData } from "@/domain/video";

declare global {
  interface Window {
    __GIOUTUBE_BOOTSTRAP__?: AppBootstrapData;
  }
}
