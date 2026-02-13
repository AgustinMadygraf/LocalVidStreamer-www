export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "--:--";
  }

  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}`;
  }

  return `${pad(minutes)}:${pad(remainingSeconds)}`;
}

export function inferExtension(path: string): string {
  const idx = path.lastIndexOf(".");

  if (idx === -1 || idx === path.length - 1) {
    return "UNKNOWN";
  }

  return path.slice(idx + 1).toUpperCase();
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}
