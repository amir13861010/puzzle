import { getPayloadClient } from "@/lib/payload";
import { recordSecurityEvent } from "@/lib/security/schema";

export const dynamic = "force-dynamic";

function sameSecret(left: string, right: string) {
  if (!left || left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return diff === 0;
}

export async function POST(request: Request) {
  const secret = process.env.PAYLOAD_SECRET || "";
  if (!sameSecret(request.headers.get("x-puzzle-shield") || "", secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  let body: { ip?: unknown; method?: unknown; path?: unknown; category?: unknown; rule?: unknown; score?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const score = Number(body.score);
  if (!Number.isFinite(score) || score < 0 || score > 100) return Response.json({ ok: false }, { status: 400 });
  const payload = await getPayloadClient();
  await recordSecurityEvent(payload, {
    ip: String(body.ip || "").slice(0, 64),
    method: String(body.method || "GET").slice(0, 8),
    path: String(body.path || "/").slice(0, 300),
    category: String(body.category || "unknown").slice(0, 24),
    rule: String(body.rule || "").slice(0, 48),
    score,
  });
  return Response.json({ ok: true });
}
