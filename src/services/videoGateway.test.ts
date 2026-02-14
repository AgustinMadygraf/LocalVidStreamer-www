import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as bootstrapService from "@/services/bootstrap";
import {
  __resetVideoGatewayStateForTests,
  loadCatalog,
  loadWatchDetails
} from "@/services/videoGateway";

describe("videoGateway legacy compatibility", () => {
  beforeEach(() => {
    __resetVideoGatewayStateForTests();
    vi.spyOn(bootstrapService, "readBootstrapData").mockReturnValue(null);
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("falls back to legacy /search when /api/catalog fails", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(createJsonResponse(404, { detail: "Not found" }));
    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        "Movies/Matrix.mp4": "/static/matrix.jpg",
        "clip.mp4": "/static/clip.jpg"
      })
    );

    const catalog = await loadCatalog();

    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/catalog");
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/search");
    expect(catalog.selectedCategory).toBe("all");
    expect(catalog.categories).toEqual(expect.arrayContaining(["Movies", "General"]));
    expect(catalog.videos).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "Movies/Matrix.mp4",
          title: "Matrix.mp4",
          category: "Movies",
          watchUrl: "/watch?v=Movies%2FMatrix.mp4"
        }),
        expect.objectContaining({
          id: "clip.mp4",
          title: "clip.mp4",
          category: "General",
          watchUrl: "/watch?v=clip.mp4"
        })
      ])
    );
  });

  it("builds legacy watch payload from /search when /api/watch fails", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(createJsonResponse(404, { detail: "Not found" }));
    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        "Movies/Matrix.mp4": "/static/matrix.jpg",
        "Movies/Alien.mp4": "/static/alien.jpg",
        "clip.mp4": "/static/clip.jpg"
      })
    );

    const details = await loadWatchDetails("Movies/Matrix.mp4");

    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/watch?v=Movies%2FMatrix.mp4");
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/search");
    expect(details.id).toBe("Movies/Matrix.mp4");
    expect(details.title).toBe("Matrix.mp4");
    expect(details.videoUrl).toBe("/stream?v=Movies%2FMatrix.mp4");
    expect(details.subtitleUrl).toBe("/subtitles/Movies%2FMatrix.mp4");
    expect(details.extension).toBe("MP4");
    expect(details.related.length).toBeGreaterThan(0);
    expect(details.related.some((video) => video.id === "Movies/Matrix.mp4")).toBe(false);
  });

  it("derives subtitle url for mkv when modern watch payload omits subtitleUrl", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        id: "Series/E01.mkv",
        title: "Episode 1",
        videoUrl: "/video/Series/E01.mkv",
        extension: "MKV",
        related: []
      })
    );

    const details = await loadWatchDetails("Series/E01.mkv");

    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual([
      "/api/watch?v=Series%2FE01.mkv"
    ]);
    expect(details.subtitleUrl).toBe("/subtitles/Series%2FE01.mkv");
  });

  it("uses requested video id when modern watch payload omits id", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        title: "Episode 1",
        videoUrl: "/video/Series/E01.mkv",
        extension: "MKV",
        related: []
      })
    );

    const details = await loadWatchDetails("Series/E01.mkv");

    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual([
      "/api/watch?v=Series%2FE01.mkv"
    ]);
    expect(details.id).toBe("Series/E01.mkv");
    expect(details.subtitleUrl).toBe("/subtitles/Series%2FE01.mkv");
  });

  it("normalizes legacy-shaped modern /api/watch payload and forces mkv subtitle endpoint", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        videoId: "Alien.1979/Alien_1979.mkv",
        videoUrl: "/video/Alien.1979/Alien_1979.mkv",
        subtitleUrl: "/subtitles/Alien.1979/Alien_1979.srt",
        relatedVideos: {
          "Artificial-subtitled_v1.mp4": "/static/_default_thumbnail.jpg"
        }
      })
    );

    const details = await loadWatchDetails("Alien.1979/Alien_1979.mkv");

    expect(details.id).toBe("Alien.1979/Alien_1979.mkv");
    expect(details.title).toBe("Alien_1979.mkv");
    expect(details.extension).toBe("MKV");
    expect(details.videoUrl).toBe("/video/Alien.1979/Alien_1979.mkv");
    expect(details.subtitleUrl).toBe("/subtitles/Alien.1979%2FAlien_1979.mkv");
    expect(details.related).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "Artificial-subtitled_v1.mp4",
          watchUrl: "/watch?v=Artificial-subtitled_v1.mp4"
        })
      ])
    );
  });

  it("encodes hash in media URLs to avoid browser fragment truncation", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        id: "Movies/Test#Sample.mp4",
        title: "Test Sample",
        videoUrl: "/video/Movies/Test#Sample.mp4",
        subtitleUrl: "/subtitles/Movies/Test#Sample.srt",
        extension: "MP4",
        related: []
      })
    );

    const details = await loadWatchDetails("Movies/Test#Sample.mp4");

    expect(details.videoUrl).toBe("/video/Movies/Test%23Sample.mp4");
    expect(details.subtitleUrl).toBe("/subtitles/Movies/Test%23Sample.srt");
  });

  it("skips modern watch endpoint after catalog 404 switches gateway to legacy mode", async () => {
    const fetchMock = vi.mocked(fetch);

    fetchMock.mockResolvedValueOnce(createJsonResponse(404, { detail: "Not found" }));
    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        "Movies/Matrix.mp4": "/static/matrix.jpg",
        "Movies/Alien.mp4": "/static/alien.jpg"
      })
    );
    fetchMock.mockResolvedValueOnce(
      createJsonResponse(200, {
        "Movies/Matrix.mp4": "/static/matrix.jpg",
        "Movies/Alien.mp4": "/static/alien.jpg"
      })
    );

    await loadCatalog();
    await loadWatchDetails("Movies/Matrix.mp4");

    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual([
      "/api/catalog",
      "/search",
      "/search"
    ]);
  });

  it("switches to legacy watch mode after timeout to avoid repeated /api/watch retries", async () => {
    const fetchMock = vi.mocked(fetch);
    const legacyPayload = {
      "Movies/Matrix.mp4": "/static/matrix.jpg",
      "Movies/Alien.mp4": "/static/alien.jpg"
    };

    fetchMock.mockRejectedValueOnce(new DOMException("Aborted", "AbortError"));
    fetchMock.mockResolvedValueOnce(createJsonResponse(200, legacyPayload));
    fetchMock.mockResolvedValueOnce(createJsonResponse(200, legacyPayload));

    await loadWatchDetails("Movies/Matrix.mp4");
    await loadWatchDetails("Movies/Alien.mp4");

    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual([
      "/api/watch?v=Movies%2FMatrix.mp4",
      "/search",
      "/search"
    ]);
  });
});

function createJsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  } as Response;
}
