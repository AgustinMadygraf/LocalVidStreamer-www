import { appConfig } from "@/config";
import { toErrorMessage } from "@/utils/errors";

const DEFAULT_API_TIMEOUT_MS = appConfig.api.requestTimeoutMs;

interface FetchJsonOptions {
  timeoutMs?: number;
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  options: FetchJsonOptions = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new HttpRequestError(url, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof HttpRequestError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new TimeoutRequestError(url, timeoutMs);
    }

    throw new NetworkRequestError(url, toErrorMessage(error));
  } finally {
    clearTimeout(timer);
  }
}

export function toHttpErrorPayload(
  error: unknown
): Record<string, unknown> | null {
  if (!error) {
    return null;
  }

  if (error instanceof HttpRequestError) {
    return {
      name: error.name,
      message: error.message,
      url: error.url,
      status: error.status
    };
  }

  if (error instanceof TimeoutRequestError) {
    return {
      name: error.name,
      message: error.message,
      url: error.url,
      timeoutMs: error.timeoutMs
    };
  }

  if (error instanceof NetworkRequestError) {
    return {
      name: error.name,
      message: error.message,
      url: error.url,
      reason: error.reason
    };
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message
    };
  }

  return {
    message: String(error)
  };
}

export class HttpRequestError extends Error {
  readonly url: string;
  readonly status: number;

  constructor(url: string, status: number) {
    super(`HTTP ${status}`);
    this.name = "HttpRequestError";
    this.url = url;
    this.status = status;
  }
}

class TimeoutRequestError extends Error {
  readonly url: string;
  readonly timeoutMs: number;

  constructor(url: string, timeoutMs: number) {
    super(`Request timed out after ${timeoutMs}ms`);
    this.name = "TimeoutRequestError";
    this.url = url;
    this.timeoutMs = timeoutMs;
  }
}

class NetworkRequestError extends Error {
  readonly url: string;
  readonly reason: string;

  constructor(url: string, reason: string) {
    super(`Network error while requesting ${url}: ${reason}`);
    this.name = "NetworkRequestError";
    this.url = url;
    this.reason = reason;
  }
}
