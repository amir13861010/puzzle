import { getPayloadClient } from "@/lib/payload";
import { runMediaOptimize } from "@/lib/tools/media-optimizer/run";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  const payload = await getPayloadClient();
  const { user } = await payload.auth({ headers: request.headers });
  if (!user) {
    return Response.json({ error: "فقط از داخل پنل ادمین می‌شود این ابزار را اجرا کرد." }, { status: 401 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: unknown) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const url = new URL(request.url);
        const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
        const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || url.host;
        const report = await runMediaOptimize({
          origin: `${proto}://${host}`,
          payload,
          onProgress: (event) => send(event),
        });
        send({ type: "done", report });
      } catch (error) {
        send({ type: "error", message: error instanceof Error ? error.message : "بررسی فایل‌ها کامل نشد." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}
