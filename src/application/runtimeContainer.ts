import type { AppContainer } from "@/application/container";
import { appContainer } from "@/application/container";

let currentContainer: AppContainer = appContainer;

export function getAppContainer(): AppContainer {
  return currentContainer;
}

export function setAppContainer(container: AppContainer): void {
  currentContainer = container;
}

export function resetAppContainer(): void {
  currentContainer = appContainer;
}
