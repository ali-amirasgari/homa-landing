// web/features/admin/PanelHeader.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brand } from "@/components/Brand";
import { callApi } from "@/lib/api-client";
import { can, type Permission } from "@/lib/permissions";
import type { CurrentUser } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";
import styles from "./Panel.module.css";

const LINKS: readonly { href: string; label: string; permission?: Permission }[] = [
  { href: "/admin/applicants", label: "دانشجویان", permission: "submissions:read" },
  { href: "/admin/partners", label: "همکاری", permission: "submissions:read" },
  { href: "/admin/users", label: "کاربران", permission: "users:manage" },
  { href: "/admin/activity", label: "فعالیت‌ها", permission: "audit:read" },
  { href: "/admin/account", label: "حساب من" },
];

export function PanelHeader({ user }: { user: CurrentUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, run } = useSubmit();
  const links = LINKS.filter(({ permission }) => !permission || (!user.mustChangePassword && can(user.role, permission)));

  const signOut = async (): Promise<void> => {
    const result = await run(() => callApi("/admin/auth/logout", { method: "POST" }));
    if (!result?.ok) return;
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <header className={styles.header}>
      <Brand href="/admin/applicants" />
      <nav aria-label="بخش‌های پنل">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" className={styles.textButton} onClick={signOut} disabled={state.pending}>
        خروج
      </button>
    </header>
  );
}
