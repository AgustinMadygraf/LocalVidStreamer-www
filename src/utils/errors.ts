export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

export function isTestMode(): boolean {
  return import.meta.env.MODE === "test";
}

export function isDevMode(): boolean {
  return import.meta.env.DEV;
}

export function shouldUseDevLogs(): boolean {
  return isDevMode() && !isTestMode();
}
