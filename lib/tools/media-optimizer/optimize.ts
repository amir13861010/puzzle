import sharp from "sharp";

export type OptimizedFile = {
  buffer: Buffer;
  note: string;
};

export function stripJpegMetadata(input: Buffer): Buffer | null {
  if (input.length < 4 || input[0] !== 0xff || input[1] !== 0xd8) return null;
  const out: Buffer[] = [Buffer.from([0xff, 0xd8])];
  let offset = 2;
  let removed = 0;

  while (offset < input.length) {
    if (input[offset] !== 0xff) return null;
    let markerIndex = offset + 1;
    while (markerIndex < input.length && input[markerIndex] === 0xff) markerIndex += 1;
    if (markerIndex >= input.length) return null;
    const marker = input[markerIndex];
    if (marker === 0xd9 || marker === 0xda) {
      out.push(input.subarray(offset));
      break;
    }
    const standalone = marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7);
    if (standalone) {
      out.push(input.subarray(offset, markerIndex + 1));
      offset = markerIndex + 1;
      continue;
    }
    if (markerIndex + 3 > input.length) return null;
    const size = input.readUInt16BE(markerIndex + 1);
    const end = markerIndex + 1 + size;
    if (size < 2 || end > input.length) return null;
    const header = input.subarray(markerIndex + 3, Math.min(end, markerIndex + 40)).toString("latin1");
    const drop =
      marker === 0xfe ||
      marker === 0xed ||
      (marker === 0xe1 && (header.startsWith("Exif\0\0") || header.startsWith("http://ns.adobe.com/xap")));
    if (drop) removed += end - offset;
    else out.push(input.subarray(offset, end));
    offset = end;
  }

  if (removed < 24) return null;
  return Buffer.concat(out);
}

export function optimizeSvg(input: Buffer): Buffer | null {
  const text = input.toString("utf8");
  if (!text.includes("<svg")) return null;
  const next = text.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").trim();
  if (!next.includes("<svg") || !next.includes("</svg>") || next.length >= input.length - 16) return null;
  return Buffer.from(next);
}

export async function optimizeLossless(input: Buffer, mime: string | null): Promise<OptimizedFile | null> {
  const type = (mime || "").toLowerCase();
  const head = input.subarray(0, 180).toString("utf8").trimStart().toLowerCase();
  if (type.includes("svg") || head.startsWith("<svg") || head.startsWith("<?xml")) {
    const svg = optimizeSvg(input);
    return svg ? { buffer: svg, note: "فاصله و توضیح اضافهٔ SVG حذف شد." } : null;
  }
  if (input[0] === 0xff && input[1] === 0xd8) {
    const jpeg = stripJpegMetadata(input);
    return jpeg ? { buffer: jpeg, note: "اطلاعات اضافی JPEG حذف شد و خود تصویر دست نخورده ماند." } : null;
  }

  const base = sharp(input, { failOn: "none", animated: false, limitInputPixels: 80_000_000 });
  const meta = await base.metadata();
  if ((meta.pages || 1) > 1) return null;
  if (meta.format === "png") {
    const buffer = await sharp(input, { failOn: "none" }).png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true }).toBuffer();
    return buffer.length + 32 < input.length ? { buffer, note: "PNG بدون تغییر پیکسل فشرده‌تر ذخیره شد." } : null;
  }
  if (meta.format === "webp") {
    const buffer = await sharp(input, { failOn: "none" }).webp({ lossless: true, effort: 4 }).toBuffer();
    return buffer.length + 32 < input.length ? { buffer, note: "WebP بدون افت پیکسل دوباره بسته شد." } : null;
  }
  return null;
}
