import { NextResponse } from "next/server";
import { noteSample } from "@/lib/monitoring/collect";

const LIMITS: Record<string, number> = {
  lcp: 60000,
  inp: 10000,
  cls: 10,
  ttfb: 60000,
  fcp: 60000,
};

export async function POST(request: Request) {
  let body: { metric?: unknown; value?: unknown; path?: unknown };
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const metric = typeof body.metric === "string" ? body.metric : "";
  const max = LIMITS[metric];
  const value = typeof body.value === "number" ? body.value : Number(body.value);
  if (!max || !Number.isFinite(value) || value < 0 || value > max) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const path = (typeof body.path === "string" ? body.path : "/").slice(0, 300);
  noteSample({ kind: "vital", metric, value, path });
  return NextResponse.json({ ok: true });
}
