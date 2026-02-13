// static/js/subtitleService.js

export const fetchSubtitles = async (src) => {
    const response = await fetch(src);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.text();
};
