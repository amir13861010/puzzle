import { writeFile } from "fs/promises";
import sharp from "sharp";

const MAX_EDGE = 2400;
const KEEP_UNDER_BYTES = 2_500_000;

type UploadedFile = {
  name: string;
  data: Buffer;
  mimetype: string;
  size: number;
  tempFilePath?: string;
  clientUploadContext?: unknown;
};

function isHeic(file: UploadedFile) {
  const mime = (file.mimetype || "").toLowerCase();
  return mime.includes("heic") || mime.includes("heif") || /\.hei[cf]$/i.test(file.name || "");
}

function isRaster(file: UploadedFile) {
  const mime = (file.mimetype || "").toLowerCase();
  return mime === "image/jpeg" || mime === "image/png" || mime === "image/webp" || mime === "image/tiff" || mime === "image/avif" || mime === "image/bmp" || isHeic(file);
}

export async function normalizeUploadedImage(file: UploadedFile) {
  if (!isRaster(file)) return;
  const source = file.tempFilePath || file.data;
  if (!source || (Buffer.isBuffer(source) && source.length === 0)) return;

  const image = sharp(source, { failOn: "none", limitInputPixels: false, animated: false }).rotate();
  const meta = await image.metadata();
  if ((meta.pages || 1) > 1) return;
  const edge = Math.max(meta.width || 0, meta.height || 0);
  const heic = isHeic(file);
  if (!heic && edge > 0 && edge <= MAX_EDGE && file.size <= KEEP_UNDER_BYTES) return;

  const buffer = await image
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80, effort: 2, smartSubsample: true })
    .toBuffer();
  if (buffer.length < 1024) return;

  const dot = (file.name || "image").lastIndexOf(".");
  const base = (dot > 0 ? file.name.slice(0, dot) : file.name || "image").replace(/[()[\]{}#?%\\]+/g, "") || "image";
  file.name = `${base}.webp`;
  file.mimetype = "image/webp";
  file.size = buffer.length;
  file.data = buffer;
  // The browser already stored this file. Dropping the client-upload receipt
  // here makes storage upload `file.data`, which is still empty when the bytes
  // only exist in the temp file, and that write replaces the original with 0 bytes.
  if (file.tempFilePath) {
    try {
      await writeFile(file.tempFilePath, buffer);
    } catch {
      file.tempFilePath = "";
    }
  }
}
