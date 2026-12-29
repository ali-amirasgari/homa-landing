// web/features/landing/SiteFooter.tsx
import styles from "./SiteFooter.module.css";

const CONTACT = { phone: "+989128452137", phoneText: "۰۹۱۲۸۴۵۲۱۳۷", email: "Homa.Hackathon@gmail.com" } as const;

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <span>هما | هکاتون استعدادهای خلاق</span>
      <a href={`tel:${CONTACT.phone}`} dir="ltr">
        {CONTACT.phoneText}
      </a>
      <a href={`mailto:${CONTACT.email}`} dir="ltr">
        {CONTACT.email}
      </a>
    </footer>
  );
}
