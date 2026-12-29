// server/config/env.ts
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  UPLOAD_DIR: z.string().min(1).default("./storage/resumes"),
  SITE_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:3000").transform((url) => new URL(url).origin),
});

export type Env = Readonly<z.infer<typeof schema> & { secureCookies: boolean }>;

let env: Env | null = null;

/** Read on first use and not on import, so that `next build` needs no secrets. */
export function getEnv(): Env {
  if (env) return env;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  return (env = { ...parsed.data, secureCookies: parsed.data.SITE_URL.startsWith("https://") });
}
