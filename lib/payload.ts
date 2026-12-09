import { getPayload } from "payload";
import config from "@payload-config";
import { instrumentDatabase } from "./monitoring/collect";

let cachedPayload: Awaited<ReturnType<typeof getPayload>> | null = null;

export async function getPayloadClient() {
  if (cachedPayload) return cachedPayload;
  cachedPayload = await getPayload({ config });
  instrumentDatabase(cachedPayload);
  return cachedPayload;
}