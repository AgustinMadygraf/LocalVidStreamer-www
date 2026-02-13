document.addEventListener("DOMContentLoaded", function() {
    const video = document.getElementById("videoPlayer");

    if (!video) {
        return;
    }

    const durationBadges = document.querySelectorAll("[data-video-duration]");
    const resolutionBadges = document.querySelectorAll("[data-video-resolution]");

    if (durationBadges.length === 0 || resolutionBadges.length === 0) {
        return;
    }

    video.addEventListener("loadedmetadata", function() {
        const duration = formatDuration(video.duration);
        const resolution = `${video.videoWidth}x${video.videoHeight}`;

        durationBadges.forEach(function(badge) {
            badge.textContent = `Duracion: ${duration}`;
        });

        resolutionBadges.forEach(function(badge) {
            badge.textContent = `Resolucion: ${resolution}`;
        });
    });
});

// Utility function for thumbnails. Not invoked automatically.
function updateThumbnailDurations() {
    document.querySelectorAll(".video-duration").forEach(function(span) {
        const card = span.closest(".card");

        if (!card) {
            return;
        }

        const link = card.querySelector("a[href]");

        if (!link) {
            return;
        }

        const tempVideo = document.createElement("video");
        tempVideo.src = link.href;

        tempVideo.addEventListener("loadedmetadata", function() {
            span.textContent = formatMinutesSeconds(tempVideo.duration);
        });
    });
}

function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "--:--";
    }

    const totalSeconds = Math.floor(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    return formatMinutesSeconds(totalSeconds);
}

function formatMinutesSeconds(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return "--:--";
    }

    const totalSeconds = Math.floor(seconds);
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
