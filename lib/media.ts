type MediaSize = {
  url?: string | null;
  width?: number | null;
};

export type MediaLike = {
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
  mimeType?: string | null;
  filename?: string | null;
  sizes?: {
    thumbnail?: MediaSize;
    card?: MediaSize;
  };
};

export function asMedia(value: unknown): MediaLike | null {
  if (!value || typeof value !== "object") return null;
  if (!("url" in value) && !("sizes" in value)) return null;
  return value as MediaLike;
}

const AUDIO_FILE = /\.(m4a|mp4a|mp3|wav|ogg|oga|aac|flac|webm)$/i;

export function isAudioFile(mimeType?: string | null, filename?: string | null) {
  if ((mimeType || "").toLowerCase().startsWith("audio/")) return true;
  return AUDIO_FILE.test(filename || "");
}

export function mediaUrl(media: MediaLike | null | undefined, size: "card" | "thumbnail" = "card") {
  if (!media) return null;
  return media.sizes?.[size]?.url || media.url || null;
}
