// server/http/body.ts
import { AppError, PayloadTooLargeError } from "../shared/errors";

const MAX_JSON_BYTES = 50 * 1024;
const invalid = (): AppError => new AppError(400, "درخواست نامعتبر است.");

/** Route handlers have no size limit of their own, and Content-Length can lie, so the bytes are counted. */
async function readLimited(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer>> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) throw new PayloadTooLargeError();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (request.body) {
    for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
      size += chunk.byteLength;
      if (size > maxBytes) throw new PayloadTooLargeError(); // leaving the loop cancels the stream
      chunks.push(chunk);
    }
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw invalid();
  const body = await readLimited(request, MAX_JSON_BYTES);
  try {
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    throw invalid();
  }
}

export interface UploadForm {
  fields: Record<string, string>;
  files: Record<string, File>;
}

export async function readUploadForm(request: Request, maxBytes: number): Promise<UploadForm> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("multipart/form-data")) throw invalid();
  const body = await readLimited(request, maxBytes);
  const data = await new Response(body, { headers: { "Content-Type": contentType } }).formData().catch(() => {
    throw invalid();
  });
  const form: UploadForm = { fields: {}, files: {} };
  for (const [name, value] of data) {
    if (typeof value === "string") form.fields[name] = value;
    else if (value.size > 0) form.files[name] = value;
  }
  return form;
}
