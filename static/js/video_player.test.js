// static/js/video_player.test.js
import { verifySubtitlesFile } from "./video_player.js";
import { fetchSubtitles } from "./subtitleService.js";

jest.mock("./subtitleService.js", () => ({
    fetchSubtitles: jest.fn()
}));

test("verifica que los subtitulos se cargan correctamente", async () => {
    fetchSubtitles.mockResolvedValue("mock subtitle content");

    document.body.innerHTML = "<div id=\"errorContainer\"></div>";
    const errorContainer = document.getElementById("errorContainer");

    await verifySubtitlesFile("http://example.com/subtitles.srt", errorContainer);

    expect(errorContainer.innerHTML).toBe("Subtitulos verificados correctamente.");
    expect(errorContainer.style.color).toBe("green");
});

test("maneja el error de archivo de subtitulos vacio", async () => {
    fetchSubtitles.mockResolvedValue("");

    document.body.innerHTML = "<div id=\"errorContainer\"></div>";
    const errorContainer = document.getElementById("errorContainer");

    await verifySubtitlesFile("http://example.com/empty_subtitles.srt", errorContainer);

    expect(errorContainer.innerHTML).toBe("El archivo de subtitulos esta vacio.");
    expect(errorContainer.style.color).toBe("orange");
});

test("maneja el error de HTTP", async () => {
    fetchSubtitles.mockRejectedValue(new Error("HTTP error! status: 404"));

    document.body.innerHTML = "<div id=\"errorContainer\"></div>";
    const errorContainer = document.getElementById("errorContainer");

    await verifySubtitlesFile("http://example.com/not_found.srt", errorContainer);

    expect(errorContainer.innerHTML).toContain("Error al verificar los subtitulos");
    expect(errorContainer.style.color).toBe("red");
});
