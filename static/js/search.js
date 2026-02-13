// static/js/search.js
document.addEventListener("DOMContentLoaded", function() {
    const videoSearch = document.getElementById("videoSearch");
    const videoList = document.getElementById("videoList");

    if (!videoSearch || !videoList) {
        return;
    }

    const videoCards = videoList.getElementsByClassName("col-md-4");

    const filterVideos = () => {
        const searchTerm = videoSearch.value.toLowerCase();
        
        Array.from(videoCards).forEach(card => {
            const title = card.querySelector(".card-title").textContent.toLowerCase();
            const visible = title.includes(searchTerm);
            
            // Aplicar animación de fade
            if (visible) {
                card.style.display = "";
                card.style.opacity = "1";
                card.style.transition = "opacity 0.3s ease";
            } else {
                card.style.opacity = "0";
                card.style.transition = "opacity 0.3s ease";
                setTimeout(() => {
                    if (card.style.opacity === "0") {
                        card.style.display = "none";
                    }
                }, 300);
            }
        });

        // Mostrar mensaje si no hay resultados
        const visibleCards = Array.from(videoCards).filter(card => card.style.display !== "none");
        const noResultsMsg = document.getElementById("noResults");
        
        if (visibleCards.length === 0) {
            if (!noResultsMsg) {
                const msg = document.createElement("div");
                msg.id = "noResults";
                msg.className = "alert alert-info text-center mt-3";
                msg.textContent = "No se encontraron videos 😕";
                videoList.appendChild(msg);
            }
        } else if (noResultsMsg) {
            noResultsMsg.remove();
        }
    };

    videoSearch.addEventListener("input", filterVideos);
});
