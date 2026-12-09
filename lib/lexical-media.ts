import type { Payload } from "payload";
import type { MediaLike } from "./media";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
    if (record.type === "upload" && typeof record.value === "string" && UUID.test(record.value)) {
      ids.add(record.value);
    }
    if (typeof record.image === "string" && UUID.test(record.image)) ids.add(record.image);
    if (Array.isArray(record.images)) {
      for (const item of record.images) {
        if (!item || typeof item !== "object") continue;
        const image = (item as { image?: unknown }).image;
        if (typeof image === "string" && UUID.test(image)) ids.add(image);
      }
    }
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
    if (record.type === "upload" && typeof record.value === "string") {
      const doc = byId.get(record.value);
      if (doc) record.value = doc;
    }
    if (typeof record.image === "string") {
      const doc = byId.get(record.image);
      if (doc) record.image = doc;
    }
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
  const card = media.sizes?.card?.url;
  const thumb = media.sizes?.thumbnail?.url;
  const url = card || media.url;
  if (!url) return null;
  const sources = [
    thumb ? `${thumb} 480w` : null,
    card ? `${card} 1400w` : null,
    media.url && media.url !== card ? `${media.url} 2400w` : null,
  ].filter(Boolean);
  return {
    url,
    alt: media.alt || "",
    caption,
    width: media.width,
    height: media.height,
    srcSet: sources.length > 1 ? sources.join(", ") : undefined,
  };
}
