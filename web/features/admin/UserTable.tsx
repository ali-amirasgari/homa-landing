// web/features/admin/UserTable.tsx
import type { PanelUser } from "@/lib/types";
import styles from "./Panel.module.css";
import { UserRow } from "./UserRow";

export function UserTable({ items, currentUserId }: { items: PanelUser[]; currentUserId: string }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {["کاربر", "نقش", "وضعیت", "آخرین ورود", "کارها"].map((title) => (
            <th key={title}>{title}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((user) => (
          <UserRow key={user.id} user={user} isCurrent={user.id === currentUserId} />
        ))}
      </tbody>
    </table>
  );
}
