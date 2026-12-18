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
    const fallback = derivativeFilename(args.doc, filename);
    if (!fallback) return response;
    await response.body?.cancel().catch(() => undefined);
    const derivative = await handler(req, {
      ...args,
      params: { ...args.params, filename: fallback },
    });
    if (derivative instanceof Response && !emptyStoredImage(derivative, fallback)) return derivative;
    return response;
  }) as T;
}
