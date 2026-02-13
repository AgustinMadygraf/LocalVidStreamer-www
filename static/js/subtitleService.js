// static/js/subtitleService.js

export const fetchSubtitles = (src) => {
    console.log(`Fetching subtitles from: ${src}`);
    return fetch(src)
        .then(response => {
            console.log(`Fetch response status: ${response.status}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        });
};
