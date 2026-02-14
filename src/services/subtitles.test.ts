import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifySubtitleFile } from "@/services/subtitles";

describe("verifySubtitleFile", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns missing status when subtitle url is not configured", async () => {
    const result = await verifySubtitleFile(undefined);

    expect(result.color).toBe("orange");
    expect(result.code).toBe("missing");
    expect(result.message).toBe("Subtitulos no disponibles.");
  });

  it("returns missing status when subtitle endpoint responds 404", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(createTextResponse(404, ""));

    const result = await verifySubtitleFile("/subtitles/Series%2FE01.mkv");

    expect(fetchMock).toHaveBeenCalledWith("/subtitles/Series%2FE01.mkv");
    expect(result.color).toBe("orange");
    expect(result.code).toBe("missing");
    expect(result.message).toBe("Subtitulos no disponibles.");
  });

  it("returns available status when subtitle payload is valid", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      createTextResponse(
        200,
        "WEBVTT\n\n00:00:00.000 --> 00:00:01.500\nHola"
      )
    );

    const result = await verifySubtitleFile("/subtitles/Series%2FE01.mkv");

    expect(result.color).toBe("green");
    expect(result.code).toBe("available");
    expect(result.message).toBe("Subtitulos cargados y validados.");
  });
});

function createTextResponse(status: number, body: string): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => body
  } as Response;
}
