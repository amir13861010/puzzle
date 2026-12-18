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

export function mediaUrl(media: MediaLike | null | undefined, size?: "card" | "thumbnail") {
  if (!media) return null;
  const original = media.url || null;
  const sized = size ? media.sizes?.[size]?.url : null;
  // The original is the file that was actually stored. A resized copy can be
  // recorded in the document and still come back empty, so it is only a fallback.
  return original || sized || media.sizes?.card?.url || media.sizes?.thumbnail?.url || null;
}
