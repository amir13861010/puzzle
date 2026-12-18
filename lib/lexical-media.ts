import type { Payload } from "payload";
import type { MediaLike } from "./media";

const ID = /^[0-9a-f-]{16,}$/i;

function hasUrl(value: object) {
  return "url" in value && typeof (value as { url?: unknown }).url === "string" && Boolean((value as { url: string }).url);
}

function mediaId(value: unknown): string | null {
  if (typeof value === "string" && ID.test(value)) return value;
  if (!value || typeof value !== "object" || !("id" in value)) return null;
  const id = (value as { id?: unknown }).id;
  if (typeof id !== "string" || !ID.test(id) || hasUrl(value)) return null;
  return id;
}

function walk(node: unknown, visit: (record: Record<string, unknown>) => void) {
  if (Array.isArray(node)) {
    for (const item of node) walk(item, visit);
    return;
  }
  if (!node || typeof node !== "object") return;
  const record = node as Record<string, unknown>;
  visit(record);
  for (const value of Object.values(record)) {
    if (value && typeof value === "object") walk(value, visit);
  }
}

function collectIds(content: unknown) {
  const ids = new Set<string>();
  walk(content, (record) => {
    if (record.type === "upload") {
      const id = mediaId(record.value);
      if (id) ids.add(id);
    }
    const imageId = mediaId(record.image);
    if (imageId) ids.add(imageId);
  });
  return ids;
}

export async function hydrateLexicalMedia<T>(payload: Payload, content: T): Promise<T> {
  if (!content || typeof content !== "object") return content;
  const ids = collectIds(content);
  if (ids.size === 0) return content;

  const media = await payload.find({
    collection: "media",
    where: { id: { in: [...ids] } },
    depth: 0,
    limit: ids.size,
    pagination: false,
  });
  const byId = new Map(media.docs.map((doc) => [doc.id, doc]));
  const clone = structuredClone(content);

  walk(clone, (record) => {
    if (record.type === "upload") {
      const id = mediaId(record.value);
      const doc = id ? byId.get(id) : undefined;
      if (doc) record.value = doc;
    }
    const imageId = mediaId(record.image);
    const image = imageId ? byId.get(imageId) : undefined;
    if (image) record.image = image;
  });

  return clone;
}

export type Slide = {
  url: string;
  alt: string;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
  srcSet?: string;
};

export function toSlide(media: MediaLike | null, caption?: string | null): Slide | null {
  if (!media) return null;
  const url = media.url || media.sizes?.card?.url || media.sizes?.thumbnail?.url;
  if (!url) return null;
  return {
    url,
    alt: media.alt || "",
    caption,
    width: media.width,
    height: media.height,
  };
}
