import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { assessSample } from "@/lib/security/engine";

const FLOOD_LIMIT = 180;

function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "";
  return forwarded.split(",")[0]?.trim().slice(0, 64) || "0.0.0.0";
}

const BODY_PEEK_LIMIT = 8_000;

async function peekBody(request: NextRequest) {
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") return "";

  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  if (contentType.includes("multipart/form-data")) return "";

  // Edge streams bodies in ~64KiB chunks. Cloning and then cancelling after the
  // first chunk hangs middleware until Vercel returns MIDDLEWARE_INVOCATION_TIMEOUT.
  const lengthHeader = request.headers.get("content-length");
  const length = lengthHeader == null ? Number.NaN : Number(lengthHeader);
  if (!Number.isFinite(length) || length <= 0 || length > BODY_PEEK_LIMIT) return "";

  try {
    const text = await request.clone().text();
    return text.slice(0, BODY_PEEK_LIMIT);
  } catch {
    return "";
  }
}

async function floodCount(ip: string) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return 0;
  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify([
        ["INCR", `puzzle:shield:${ip}`],
        ["EXPIRE", `puzzle:shield:${ip}`, 60, "NX"],
      ]),
      signal: AbortSignal.timeout(400),
    });
    if (!response.ok) return 0;
    const data = (await response.json()) as { result?: number }[];
    return Number(data?.[0]?.result) || 0;
  } catch {
    return 0;
  }
}

function report(request: NextRequest, hit: { category: string; rule: string; score: number }, ip: string) {
  const secret = process.env.PAYLOAD_SECRET;
  if (!secret) return Promise.resolve();
  return fetch(new URL("/api/security/events", request.url), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-puzzle-shield": secret,
    },
    body: JSON.stringify({
      ip,
      method: request.method,
      path: `${request.nextUrl.pathname}${request.nextUrl.search}`.slice(0, 300),
      category: hit.category,
      rule: hit.rule,
      score: hit.score,
    }),
  }).catch(() => undefined);
}

function withSafety(response: NextResponse) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return response;
}

const PERMANENT_REDIRECTS: Record<string, string> = {
  "/&": "/",
  "/$": "/",
  "/events": "/#events",
  "/product-manager-interview-questions": "/APM",
  "/how-to-become-product-manager": "/product",
  "/courses/bussines": "/courses/business",
  "/apm": "/APM",
};

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const secret = process.env.PAYLOAD_SECRET || "";
  const logging = request.nextUrl.pathname === "/api/security/events" && secret && request.headers.get("x-puzzle-shield") === secret;
  if (logging) return withSafety(NextResponse.next());

  let pathname = request.nextUrl.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    pathname = request.nextUrl.pathname;
  }
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const redirectTarget =
    PERMANENT_REDIRECTS[normalizedPath] ?? PERMANENT_REDIRECTS[normalizedPath.toLowerCase()];
  if (redirectTarget && redirectTarget !== normalizedPath) {
    const destination = new URL(redirectTarget, request.url);
    if (!redirectTarget.includes("#") && request.nextUrl.search) {
      destination.search = request.nextUrl.search;
    }
    return withSafety(NextResponse.redirect(destination, 301));
  }

  const body = await peekBody(request);
  const interestingHeaders = ["content-type", "content-disposition", "x-forwarded-host"]
    .map((name) => request.headers.get(name) || "")
    .join("\n");
  const flood = (await floodCount(clientIp(request))) > FLOOD_LIMIT;
  const hit = assessSample(
    {
      path: request.nextUrl.pathname,
      query: request.nextUrl.search,
      header: interestingHeaders,
      body,
      userAgent: request.headers.get("user-agent") || "",
    },
    flood,
  );

  if (!hit.block) return withSafety(NextResponse.next());

  const job = report(request, hit, clientIp(request));
  event.waitUntil?.(job);
  return withSafety(new NextResponse("درخواست مسدود شد.", { status: 403 }));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|woff2?)$).*)"],
};
