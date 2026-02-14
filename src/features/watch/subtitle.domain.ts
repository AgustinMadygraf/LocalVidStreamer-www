export type SubtitleStatusColor = "green" | "orange" | "red";
export type SubtitleStatusCode = "available" | "missing" | "empty" | "error";

export interface SubtitleStatus {
  color: SubtitleStatusColor;
  message: string;
  code?: SubtitleStatusCode;
}
