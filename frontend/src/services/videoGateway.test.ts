import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as bootstrapService from "@/services/bootstrap";
import { loadCatalog, loadWatchDetails } from "@/services/videoGateway";

describe("videoGateway legacy compatibility", () => {
  beforeEach(() => {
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
    expect(details.extension).toBe("MP4");
    expect(details.related.length).toBeGreaterThan(0);
    expect(details.related.some((video) => video.id === "Movies/Matrix.mp4")).toBe(false);
  });
});

function createJsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  } as Response;
}
