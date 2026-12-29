// web/lib/api-client.ts: calls from the browser, through the /api proxy on the same origin
import type { ApiErrorBody } from "./types";

export type ApiResult<T> = { ok: true; data: T } | ({ ok: false; status: number } & ApiErrorBody);

interface RequestOptions {
  method: "POST" | "PATCH" | "DELETE";
  json?: unknown;
  form?: FormData;
}

const isErrorBody = (body: unknown): body is ApiErrorBody =>
  typeof body === "object" && body !== null && "message" in body && typeof body.message === "string" && "fields" in body && typeof body.fields === "object";

/** Never throws: every outcome is a value the form can show. */
export async function callApi<T = { ok: true }>(path: string, { method, json, form }: RequestOptions): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      body: form ?? (json === undefined ? undefined : JSON.stringify(json)),
      headers: json === undefined ? undefined : { "Content-Type": "application/json" },
      credentials: "same-origin",
    });
    const body: unknown = await response.json().catch(() => null);
    if (response.ok) return { ok: true, data: body as T };
    return { ok: false, status: response.status, ...(isErrorBody(body) ? body : { message: "ارسال انجام نشد. چند دقیقه‌ی دیگر دوباره تلاش کنید.", fields: {} }) };
  } catch {
    return { ok: false, status: 0, message: "ارتباط برقرار نشد. اینترنت خود را بررسی کنید و دوباره بفرستید.", fields: {} };
  }
}
