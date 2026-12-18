const IMAGE_FILE = /\.(avif|gif|jpe?g|png|webp)$/i;

type SizedFile = { filename?: string | null };
type MediaDoc = {
  filename?: string | null;
  sizes?: {
    card?: SizedFile | null;
    thumbnail?: SizedFile | null;
  } | null;
};

export function emptyStoredImage(response: Response, filename: string) {
  if (!IMAGE_FILE.test(filename)) return false;
  if (response.status === 204) return true;
  return response.ok && response.headers.get("content-length") === "0";
}

export function derivativeFilename(doc: MediaDoc | null | undefined, filename: string) {
  if (!doc || doc.filename !== filename) return null;
  const card = doc.sizes?.card?.filename;
  const thumbnail = doc.sizes?.thumbnail?.filename;
  if (card && card !== filename) return card;
  if (thumbnail && thumbnail !== filename) return thumbnail;
  return null;
}

type HandlerArgs = {
  doc?: MediaDoc | null;
  params?: { filename?: string; clientUploadContext?: unknown };
};

type MediaFileHandler = (req: unknown, args: HandlerArgs) => Promise<Response | null | undefined> | Response | null | undefined;

type Finder = {
  payload?: {
    find: (args: {
      collection: "media";
      depth: number;
      limit: number;
      overrideAccess: boolean;
      pagination: false;
      where: { or: Array<Record<string, { equals: string }>> };
    }) => Promise<{ docs?: MediaDoc[] }>;
  };
};

// Public reads are allowed for everyone, so the file route never loads the
// media document. Without that document the empty original cannot be matched
// to its resized copy.
async function mediaDoc(req: unknown, filename: string, doc: MediaDoc | null | undefined) {
  if (doc?.filename) return doc;
  const find = (req as Finder).payload?.find;
  if (!find) return doc ?? null;
  const found = await find({
    collection: "media",
    depth: 0,
    limit: 1,
    overrideAccess: true,
    pagination: false,
    where: {
      or: [
        { filename: { equals: filename } },
        { "sizes.thumbnail.filename": { equals: filename } },
        { "sizes.card.filename": { equals: filename } },
      ],
    },
  });
  return found.docs?.[0] ?? null;
}

export function withOriginalFallback<T extends MediaFileHandler>(handler: T): T {
  return (async (req, args) => {
    const response = await handler(req, args);
    if (!(response instanceof Response)) return response;
    const filename = args?.params?.filename;
    // Image processing downloads the original through this same handler.
    // Substituting a resized copy there would bake the wrong pixels into new sizes.
    if (!filename || args.params?.clientUploadContext || !emptyStoredImage(response, filename)) {
      return response;
    }
    const doc = await mediaDoc(req, filename, args.doc);
    const fallback = derivativeFilename(doc, filename);
    if (!fallback) return response;
    await response.body?.cancel().catch(() => undefined);
    const derivative = await handler(req, {
      ...args,
      doc,
      params: { ...args.params, filename: fallback },
    });
    if (derivative instanceof Response && !emptyStoredImage(derivative, fallback)) return derivative;
    return response;
  }) as T;
}
