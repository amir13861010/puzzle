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

function fileRoute(filename: string) {
  return `/api/media/file/${encodeURIComponent(filename)}`;
}

export function mediaUrl(media: MediaLike | null | undefined, size?: "card" | "thumbnail") {
  if (!media) return null;
  const original = media.url || null;
  const sized = size ? media.sizes?.[size]?.url : null;
  const direct = original || sized || media.sizes?.card?.url || media.sizes?.thumbnail?.url || null;
  // A direct Blob address can miss the stored folder and show a blank frame.
  // The media file route looks the file up and is the address the library uses.
  if (media.filename && (!direct || direct.includes(".blob.vercel-storage.com"))) {
    return fileRoute(media.filename);
  }
  return direct;
}
