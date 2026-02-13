document.addEventListener('DOMContentLoaded', function() {
    const video = document.getElementById('videoPlayer');
    const durationBadge = document.getElementById('videoDuration');
    const resolutionBadge = document.getElementById('videoResolution');

    function formatDuration(seconds) {
        return new Date(seconds * 1000).toISOString().substr(11, 8);
    }

    video.addEventListener('loadedmetadata', function() {
        // Actualizar duración
        const duration = formatDuration(video.duration);
        durationBadge.textContent = `⏱️ ${duration}`;

        // Actualizar resolución
        const width = video.videoWidth;
        const height = video.videoHeight;
        resolutionBadge.textContent = `📐 ${width}x${height}`;
    });
});

// Función para obtener duración de miniaturas
function updateThumbnailDurations() {
    document.querySelectorAll('.video-duration').forEach(span => {
        const videoUrl = span.closest('.card').querySelector('a').href;
        const tempVideo = document.createElement('video');
        tempVideo.src = videoUrl;
        
        tempVideo.addEventListener('loadedmetadata', function() {
            const duration = new Date(tempVideo.duration * 1000).toISOString().substr(14, 5);
            span.textContent = duration;
        });
    });
}
