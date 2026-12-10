import { rasterSizeFromBytes } from "./image-size";

const MAX_EDGE = 2400;
const KEEP_UNDER_BYTES = 1_600_000;

function safeBase(name: string) {
  const dot = name.lastIndexOf(".");
  const raw = (dot > 0 ? name.slice(0, dot) : name)
    .replace(/[()[\]{}#?%\\]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return raw.slice(0, 80) || "image";
}

function isHeic(file: File) {
  const type = file.type.toLowerCase();
  return type.includes("heic") || type.includes("heif") || /\.hei[cf]$/i.test(file.name);
}

function alreadyWebReady(file: File, edge: number) {
  const type = file.type.toLowerCase();
  const webType = type === "image/jpeg" || type === "image/png" || type === "image/webp";
  return webType && edge > 0 && edge <= MAX_EDGE && file.size <= KEEP_UNDER_BYTES;
}

function withSafeName(file: File) {
  const dot = file.name.lastIndexOf(".");
  const ext = dot > 0 ? file.name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const next = `${safeBase(file.name)}${ext ? `.${ext}` : ""}`;
  if (next === file.name) return file;
  return new File([file], next, { type: file.type, lastModified: file.lastModified });
}

async function readEdge(file: File) {
  const sample = new Uint8Array(await file.slice(0, 512 * 1024).arrayBuffer());
  const size = rasterSizeFromBytes(sample);
  if (!size) return 0;
  return Math.max(size.width, size.height);
}

function scaledSize(width: number, height: number) {
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

async function bitmapFromFile(file: File): Promise<ImageBitmap | null> {
  const sample = new Uint8Array(await file.slice(0, 512 * 1024).arrayBuffer());
  const size = rasterSizeFromBytes(sample);
  if (size) {
    const target = scaledSize(size.width, size.height);
    try {
      return await createImageBitmap(file, {
        imageOrientation: "from-image",
        resizeQuality: "high",
        resizeWidth: target.width,
        resizeHeight: target.height,
      });
    } catch {
      // The browser could not subsample this file. The next attempts decode it directly.
    }
  }

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    if (Math.max(bitmap.width, bitmap.height) <= MAX_EDGE) return bitmap;
    const target = scaledSize(bitmap.width, bitmap.height);
    const canvas = draw(bitmap, target.width, target.height);
    bitmap.close();
    if (!canvas) return null;
    return await createImageBitmap(canvas);
  } catch {
    return bitmapFromElement(file);
  }
}

function draw(source: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(source, 0, 0, width, height);
  return canvas;
}

function bitmapFromElement(file: File): Promise<ImageBitmap | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const target = scaledSize(image.naturalWidth || image.width, image.naturalHeight || image.height);
      const canvas = draw(image, target.width, target.height);
      if (!canvas) {
        resolve(null);
        return;
      }
      createImageBitmap(canvas).then(resolve).catch(() => resolve(null));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    image.src = url;
  });
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob((blob) => resolve(blob), type, quality));
}

export async function prepareUploadImage(file: File): Promise<File> {
  const type = file.type.toLowerCase();
  const heic = isHeic(file);
  if (type === "image/gif" || type === "image/svg+xml") return withSafeName(file);
  if (!type.startsWith("image/") && !heic) return file;

  const edge = await readEdge(file);
  if (alreadyWebReady(file, edge)) return withSafeName(file);

  const bitmap = await bitmapFromFile(file);
  if (!bitmap) {
    if (heic || file.size > 8_000_000 || edge > MAX_EDGE) {
      throw new Error("این عکس خیلی بزرگ است و مرورگر نتوانست کوچکش کند. همان فایل را یک بار دیگر انتخاب کنید.");
    }
    return withSafeName(file);
  }

  const target = scaledSize(bitmap.width, bitmap.height);
  const canvas = draw(bitmap, target.width, target.height);
  bitmap.close();
  if (!canvas) return withSafeName(file);

  const webp = await encode(canvas, "image/webp", 0.82);
  const jpeg = !webp || webp.size < 1024 ? await encode(canvas, "image/jpeg", 0.86) : null;
  const blob = webp && webp.size >= 1024 ? webp : jpeg;
  if (!blob || blob.size < 1024) {
    if (heic || file.size > 8_000_000 || edge > MAX_EDGE) {
      throw new Error("این عکس خیلی بزرگ است و مرورگر نتوانست کوچکش کند. همان فایل را یک بار دیگر انتخاب کنید.");
    }
    return withSafeName(file);
  }

  const extension = blob.type === "image/jpeg" ? "jpg" : "webp";
  return new File([blob], `${safeBase(file.name)}.${extension}`, { type: blob.type, lastModified: Date.now() });
}
