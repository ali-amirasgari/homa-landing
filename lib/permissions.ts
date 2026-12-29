// lib/permissions.ts: the one table of who may do what. The server enforces it, the panel uses it to hide what is not allowed.
import type { Role } from "./types";

export type Permission = "submissions:read" | "submissions:review" | "submissions:delete" | "users:manage" | "audit:read";

const POLICY: Readonly<Record<Role, readonly Permission[]>> = {
  viewer: ["submissions:read"],
  editor: ["submissions:read", "submissions:review"],
  owner: ["submissions:read", "submissions:review", "submissions:delete", "users:manage", "audit:read"],
};

export const can = (role: Role, permission: Permission): boolean => POLICY[role].includes(permission);
