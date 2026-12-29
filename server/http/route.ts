// server/http/route.ts: wraps every API route, so that no route can forget a check
import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { can, type Permission } from "@/lib/permissions";
import { getEnv } from "../config/env";
import { getServices, type Services } from "../container";
import type { Actor } from "../modules/audit/audit.service";
import type { SessionUser } from "../modules/auth/session.repository";
import { ForbiddenError, UnauthorizedError } from "../shared/errors";
import { toErrorResponse } from "./error-response";
import { readSessionToken } from "./session-cookie";

type Params = Record<string, string>;
interface NextContext {
  params: Promise<Params>;
}
export interface PublicContext {
  request: NextRequest;
  params: Params;
  services: Services;
  /** The visitor's address, as set by the trusted proxy in front of the app. */
  ip: string | null;
}
export interface PanelContext extends PublicContext {
  user: SessionUser;
  actor: Actor & { id: string };
  token: string;
}
interface PanelOptions {
  /** Who may call it. "signed-in" also lets in people who still have to replace their first password. */
  allow: Permission | "signed-in";
}
type RouteHandler = (request: NextRequest, context: NextContext) => Promise<Response>;

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** CSRF guard on top of SameSite cookies: browsers send Origin with every write. */
function assertSameOrigin(request: NextRequest): void {
  if (!SAFE_METHODS.has(request.method) && request.headers.get("origin") !== getEnv().SITE_URL) throw new ForbiddenError("این درخواست از سایت هما نیامده است.");
}

/** The last entry is the one our own proxy added; anything before it can be made up by the visitor. */
const addressOf = (request: NextRequest): string | null => request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || null;

function secure(response: Response): Response {
  response.headers.set("Cache-Control", "no-store");
  if (!response.headers.has("Content-Security-Policy")) response.headers.set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  return response;
}

/** Open to everyone. A handler that returns nothing answers { ok: true }. */
export function publicRoute(handler: (context: PublicContext) => Promise<Response | void>): RouteHandler {
  return async (request, { params }) => {
    try {
      assertSameOrigin(request);
      const response = await handler({ request, params: await params, services: getServices(), ip: addressOf(request) });
      return secure(response ?? NextResponse.json({ ok: true }));
    } catch (error) {
      return secure(toErrorResponse(error, request));
    }
  };
}

/** Needs a signed-in user with the given permission. */
export function panelRoute({ allow }: PanelOptions, handler: (context: PanelContext) => Promise<Response | void>): RouteHandler {
  return publicRoute(async (context) => {
    const token = readSessionToken(context.request.cookies);
    const user = token ? await context.services.auth.authenticate(token) : null;
    if (!token || !user) throw new UnauthorizedError();
    if (allow !== "signed-in") {
      if (user.mustChangePassword) throw new ForbiddenError("پیش از ادامه، رمز خود را تغییر دهید.");
      if (!can(user.role, allow)) throw new ForbiddenError();
    }
    return handler({ ...context, token, user, actor: { id: user.id, name: user.displayName, ip: context.ip } });
  });
}
