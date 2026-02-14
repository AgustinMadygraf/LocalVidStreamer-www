import { describe, expect, it } from "vitest";
import { formatDuration, inferExtension } from "@/utils/time";

describe("formatDuration", () => {
  it("returns mm:ss for durations under one hour", () => {
    expect(formatDuration(65)).toBe("01:05");
  });

  it("returns hh:mm:ss for durations over one hour", () => {
    expect(formatDuration(3670)).toBe("01:01:10");
  });

  it("returns placeholder for invalid values", () => {
    expect(formatDuration(Number.NaN)).toBe("--:--");
    expect(formatDuration(-5)).toBe("--:--");
  });
});

describe("inferExtension", () => {
  it("extracts uppercase extension from path", () => {
    expect(inferExtension("/videos/demo.mp4")).toBe("MP4");
  });

  it("returns UNKNOWN when extension cannot be inferred", () => {
    expect(inferExtension("/videos/demo")).toBe("UNKNOWN");
  });
});
