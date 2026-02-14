const EXTENSION_PATTERN = /\.(mp4|mkv|avi|mov|webm|m4v|flv|wmv|mpeg|mpg)$/i;
const TECHNICAL_TOKEN_PATTERN =
  /^(?:\d{3,4}p|\d{2,3}fps|x26[45]|h26[45]|hevc|aac|ac3|hdr|10bit|8bit|bluray|brrip|webrip|dvdrip)$/i;

export function displayTitle(value: string): string {
  const raw = value.trim();

  if (!raw) {
    return "";
  }

  const normalizedPath = raw.replaceAll("\\", "/");
  const lastSegment = normalizedPath.split("/").at(-1) ?? raw;
  let title = lastSegment.replace(EXTENSION_PATTERN, "");

  title = title.replace(
    /\((?=[^)]*(?:fps|x264|x265|h264|h265|hevc|aac|ac3|2160p|1440p|1080p|720p|480p))[^)]*\)/gi,
    ""
  );

  const pieces = title.split(/[\s._-]+/);
  const technicalIndex = pieces.findIndex((piece) => TECHNICAL_TOKEN_PATTERN.test(piece));

  if (technicalIndex > -1) {
    title = pieces.slice(0, technicalIndex).join(" ");
  } else {
    title = pieces.join(" ");
  }

  title = title.replace(/\s+/g, " ").trim();

  if (!title) {
    return lastSegment.replace(/\s+/g, " ").trim();
  }

  return title;
}
