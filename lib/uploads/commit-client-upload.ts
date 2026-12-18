import { readFile } from "fs/promises";

type UploadFile = {
  data?: Buffer;
  size?: number;
  tempFilePath?: string;
  clientUploadContext?: unknown;
};

// Client uploads keep the bytes in a temp file and an empty `data` buffer.
// Storage skips its own upload while the receipt is present, then a later step
// was uploading that empty buffer and wiping the original. Copy the temp bytes
// in first, and only then drop the receipt so the stored original matches them.
export async function commitClientUploadBytes(file: UploadFile | null | undefined) {
  if (!file) return;
  const missing = !Buffer.isBuffer(file.data) || file.data.length === 0;
  if (missing && file.tempFilePath) {
    try {
      const bytes = await readFile(file.tempFilePath);
      if (bytes.length > 0) {
        file.data = bytes;
        file.size = bytes.length;
      }
    } catch {
      // Leave the receipt in place. An empty buffer must not replace the blob.
    }
  }
  if (Buffer.isBuffer(file.data) && file.data.length > 0 && file.clientUploadContext) {
    delete file.clientUploadContext;
  }
}
