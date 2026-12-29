// web/features/admin/UserRow.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { callApi, type ApiResult } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { ROLES, type PanelUser } from "@/lib/types";
import { useSubmit } from "@/lib/use-submit";
import { ConfirmButton } from "./ConfirmButton";
import styles from "./Panel.module.css";
import { generatePassword } from "./password";

const stateOf = (user: PanelUser): string => (!user.isActive ? "غیرفعال" : user.mustChangePassword ? "منتظر تغییر رمز" : "فعال");

export function UserRow({ user, isCurrent }: { user: PanelUser; isCurrent: boolean }) {
  const router = useRouter();
  const { state, run } = useSubmit();
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const path = `/admin/users/${user.id}`;

  const send = async (call: () => Promise<ApiResult<unknown>>): Promise<boolean> => {
    setNewPassword(null);
    const result = await run(call);
    if (result?.ok) router.refresh();
    return result?.ok ?? false;
  };
  const resetPassword = async (): Promise<void> => {
    const password = generatePassword();
    if (await send(() => callApi(`${path}/password`, { method: "POST", json: { password } }))) setNewPassword(password);
  };

  return (
    <tr className={user.isActive ? undefined : styles.muted}>
      <td>
        <b>{user.displayName}</b>
        <small>
          <bdi>{user.username}</bdi>
          {isCurrent && " (شما)"}
        </small>
      </td>
      <td>
        {isCurrent ? (
          ROLES[user.role]
        ) : (
          <select value={user.role} aria-label={`نقش ${user.displayName}`} disabled={state.pending} onChange={({ target }) => void send(() => callApi(path, { method: "PATCH", json: { role: target.value } }))}>
            {Object.entries(ROLES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </td>
      <td>{stateOf(user)}</td>
      <td>{user.lastLoginAt ? formatDate(user.lastLoginAt) : "هنوز وارد نشده"}</td>
      <td>
        {!isCurrent && (
          <div className={styles.actions}>
            <button type="button" className={styles.textButton} disabled={state.pending} onClick={() => void send(() => callApi(path, { method: "PATCH", json: { isActive: !user.isActive } }))}>
              {user.isActive ? "غیرفعال کردن" : "فعال کردن"}
            </button>
            <ConfirmButton label="رمز تازه" confirmLabel="رمز قبلی باطل شود" disabled={state.pending} onConfirm={() => void resetPassword()} />
            <ConfirmButton label="حذف" confirmLabel="کاربر حذف شود" disabled={state.pending} onConfirm={() => void send(() => callApi(path, { method: "DELETE" }))} />
          </div>
        )}
        {newPassword && (
          <p className={styles.success} role="status">
            رمز تازه: <bdi>{newPassword}</bdi>
          </p>
        )}
        {state.message && (
          <p className={styles.error} role="alert">
            {state.message}
          </p>
        )}
      </td>
    </tr>
  );
}
