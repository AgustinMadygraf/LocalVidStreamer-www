import { describe, expect, it } from "vitest";
import { displayTitle } from "@/utils/displayTitle";

describe("displayTitle", () => {
  it("removes media extension and normalizes separators", () => {
    expect(displayTitle("Movies/Alien_1979.mp4")).toBe("Alien 1979");
  });

  it("removes technical suffix tokens", () => {
    expect(displayTitle("Clip_220p_25fps_H264-AAC.mp4")).toBe("Clip");
  });

  it("removes parenthetical technical metadata", () => {
    expect(displayTitle("My.Video (1080p_x264_AC3).mkv")).toBe("My Video");
  });

  it("returns normalized fallback when title becomes empty", () => {
    expect(displayTitle("   ")).toBe("");
    expect(displayTitle("///x265.mp4")).toBe("x265.mp4");
  });
});
