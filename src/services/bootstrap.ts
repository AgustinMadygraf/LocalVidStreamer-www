import type { AppBootstrapData } from "@/domain/video";

const SCRIPT_ID = "app-bootstrap";

export function readBootstrapData(): AppBootstrapData | null {
  if (typeof window !== "undefined" && window.__GIOUTUBE_BOOTSTRAP__) {
    return window.__GIOUTUBE_BOOTSTRAP__;
  }

  if (typeof document === "undefined") {
    return null;
  }

  const node = document.getElementById(SCRIPT_ID);

  if (!node) {
    return null;
  }

  const payload = node.textContent?.trim();

  if (!payload) {
    return null;
  }

  try {
    return JSON.parse(payload) as AppBootstrapData;
  } catch (error) {
    console.warn("Invalid bootstrap payload", error);
    return null;
  }
}
