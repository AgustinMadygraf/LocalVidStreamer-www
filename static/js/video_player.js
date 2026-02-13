// static/js/video_player.js
import { fetchSubtitles } from "./subtitleService.js";

function setStatusMessage(container, message, color) {
    if (!container) {
        return;
    }

    container.innerHTML = message;
    container.style.color = color;
}

const verifySubtitlesFile = async (src, errorContainer) => {
    if (!src) {
        setStatusMessage(errorContainer, "No subtitle source provided.", "orange");
        return;
    }

    try {
        const data = await fetchSubtitles(src);

        if (data.trim() === "") {
            setStatusMessage(errorContainer, "El archivo de subtitulos esta vacio.", "orange");
            return;
        }

        setStatusMessage(errorContainer, "Subtitulos verificados correctamente.", "green");
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const fetchErrorMessage = `Error al verificar los subtitulos.<br>URL: ${src}<br>Mensaje: ${errorMessage}`;
        setStatusMessage(errorContainer, fetchErrorMessage, "red");
    }
};

export { verifySubtitlesFile };

document.addEventListener("DOMContentLoaded", function() {
    const track = document.getElementById("subtitlesTrack");
    const errorContainer = document.getElementById("errorContainer");

    if (!errorContainer) {
        return;
    }

    if (!track) {
        setStatusMessage(errorContainer, "No se han encontrado subtitulos.", "orange");
        return;
    }

    track.addEventListener("load", function() {
        setStatusMessage(errorContainer, "Subtitulos cargados correctamente.", "green");
    });

    track.addEventListener("error", function(event) {
        const trackElement = event.target;
        const textTrack = trackElement && trackElement.track ? trackElement.track : null;

        let errorMessage = "Error al cargar los subtitulos.<br>";
        errorMessage += `URL: ${trackElement && trackElement.src ? trackElement.src : "N/A"}<br>`;
        errorMessage += `Ready state: ${trackElement && typeof trackElement.readyState !== "undefined" ? trackElement.readyState : "N/A"}<br>`;
        errorMessage += `Track: ${textTrack && textTrack.kind ? textTrack.kind : "N/A"}<br>`;

        if (textTrack) {
            const detailedError = textTrack.error && textTrack.error.message ? textTrack.error.message : "Desconocido";
            errorMessage += `Error: ${detailedError}<br>`;
            errorMessage += `Cues: ${textTrack.cues ? textTrack.cues.length : "N/A"}<br>`;
        } else {
            errorMessage += "Error desconocido en la pista de subtitulos.";
        }

        setStatusMessage(errorContainer, errorMessage, "red");
    });

    verifySubtitlesFile(track.src, errorContainer);

    if (track.track) {
        track.track.mode = "showing";
    }
});
