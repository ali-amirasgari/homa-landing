// api/src/modules/auth/permissions.ts
import type { Role } from "../../db/schema.js";

export type Permission = "submissions:read" | "submissions:review" | "submissions:delete" | "users:manage" | "audit:read";

const POLICY: Readonly<Record<Role, readonly Permission[]>> = {
  viewer: ["submissions:read"],
  editor: ["submissions:read", "submissions:review"],
  owner: ["submissions:read", "submissions:review", "submissions:delete", "users:manage", "audit:read"],
};

export const can = (role: Role, permission: Permission): boolean => POLICY[role].includes(permission);
