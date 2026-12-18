type MediaSize = {
  url?: string | null;
  width?: number | null;
  filename?: string | null;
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

function filenameOf(size?: MediaSize | null) {
  if (size?.filename) return size.filename;
  const url = size?.url;
  if (!url) return null;
  const name = url.split("?")[0]?.split("/").pop();
  if (!name) return null;
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function variantFilename(media: MediaLike, size?: "card" | "thumbnail") {
  if (isAudioFile(media.mimeType, media.filename)) return null;
  if (size) return filenameOf(media.sizes?.[size]);
  // Originals uploaded through the browser have been stored as empty files.
  // The resized copies are the bytes that actually exist.
  return filenameOf(media.sizes?.card) || filenameOf(media.sizes?.thumbnail);
}

export function mediaUrl(media: MediaLike | null | undefined, size?: "card" | "thumbnail") {
  if (!media) return null;
  const variant = variantFilename(media, size);
  if (variant) return fileRoute(variant);
  if (media.filename) return fileRoute(media.filename);
  return media.url || media.sizes?.card?.url || media.sizes?.thumbnail?.url || null;
}
