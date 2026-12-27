import config from "@payload-config";
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from "@payloadcms/next/routes";

export const maxDuration = 60;

const getHandler = REST_GET(config);

export const GET = getHandler;
export const POST = REST_POST(config);
export const DELETE = REST_DELETE(config);
export const PATCH = REST_PATCH(config);
export const PUT = REST_PUT(config);
export const OPTIONS = REST_OPTIONS(config);

export async function HEAD(
  request: Request,
  context: Parameters<typeof getHandler>[1],
) {
  const getRequest = new Request(request.url, {
    method: "GET",
    headers: request.headers,
  });
  const response = await getHandler(getRequest, context);
  await response.body?.cancel().catch(() => undefined);
  return new Response(null, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
