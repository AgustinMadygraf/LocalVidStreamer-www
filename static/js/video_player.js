// static/js/video_player.js
import { fetchSubtitles } from './subtitleService.js';

const verifySubtitlesFile = (src, errorContainer) => {
    fetchSubtitles(src)
        .then(data => {
            console.log(`Fetched data: ${data}`);
            if (data.trim() === "") {
                errorContainer.innerHTML = 'El archivo de subtítulos está vacío.';
                errorContainer.style.color = 'orange';
            } else {
                errorContainer.innerHTML = 'Subtítulos verificados correctamente.';
                errorContainer.style.color = 'green';
            }
        })
        .catch(error => {
            let fetchErrorMessage = `Error al verificar los subtítulos.<br>URL: ${src}<br>Mensaje: ${error.message}`;
            errorContainer.innerHTML = fetchErrorMessage;
            errorContainer.style.color = 'red';
        });
};

export { verifySubtitlesFile };

document.addEventListener("DOMContentLoaded", function() {
    console.log('DOM fully loaded and parsed');
    const videoPlayer = document.getElementById('videoPlayer');
    const track = document.getElementById('subtitlesTrack');
    const errorContainer = document.getElementById('errorContainer');

    if (track) {
        console.log('Subtitles track found');
        track.addEventListener('load', function() {
            errorContainer.innerHTML = 'Subtítulos cargados correctamente.';
            errorContainer.style.color = 'green';
        });

        track.addEventListener('error', function(event) {
            const trackElement = event.target;
            let errorMessage = 'Error al cargar los subtítulos.<br>';
            errorMessage += `URL: ${trackElement.src}<br>`;
            errorMessage += `Ready state: ${trackElement.readyState}<br>`;
            errorMessage += `Track: ${trackElement.track.kind}<br>`;

            if (trackElement.track) {
                errorMessage += `Error: ${trackElement.track.error ? trackElement.track.error.message : 'Desconocido'}<br>`;
                errorMessage += `Cues: ${trackElement.track.cues ? trackElement.track.cues.length : 'N/A'}<br>`;
            } else {
                errorMessage += 'Error desconocido en la pista de subtítulos.';
            }

            errorContainer.innerHTML = errorMessage;
            errorContainer.style.color = 'red';
        });

        verifySubtitlesFile(track.src, errorContainer);

        track.track.mode = 'showing';
    } else {
        console.log('No subtitles track found');
        errorContainer.innerHTML = 'No se han encontrado subtítulos.';
        errorContainer.style.color = 'orange';
    }
});
