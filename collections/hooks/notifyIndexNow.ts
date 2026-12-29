import { after } from "next/server";
import type { CollectionAfterChangeHook } from "payload";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const INDEXNOW_HOST = "www.puzzleio.ir";
const INDEXNOW_KEY = "62e116244ce687ddfa551b02e788af45";
const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_TIMEOUT_MS = 4000;

function isProductionEnv(): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false;
  return true;
}

function buildPostUrl(slug: unknown): string | null {
  if (typeof slug !== "string") return null;
  const normalized = slug.trim().replace(/^\/+/, "");
  if (!normalized || normalized.includes("/") || /[\s?#]/.test(normalized)) {
    return null;
  }
  return `https://${INDEXNOW_HOST}/${encodeURIComponent(normalized)}`;
}

async function submitIndexNowUrl(url: string): Promise<void> {
  try {
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: [url],
      }),
      signal: AbortSignal.timeout(INDEXNOW_TIMEOUT_MS),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        `[IndexNow] Submission failed for ${url}: HTTP ${response.status} ${response.statusText}${detail ? ` - ${detail}` : ""}`,
      );
    }
  } catch (error) {
    console.error(`[IndexNow] Submission error for ${url}:`, error);
  }
}

/**
 * Notifies IndexNow asynchronously after a published post is created or updated in production.
 */
export const notifyIndexNowPost: CollectionAfterChangeHook = ({ doc }) => {
  if (!isProductionEnv()) return doc;
  if (doc?.status !== "published") return doc;

  const url = buildPostUrl(doc?.slug);
  if (!url) return doc;

  const run = () => submitIndexNowUrl(url);
  try {
    after(run);
  } catch {
    void run();
  }

  return doc;
};
