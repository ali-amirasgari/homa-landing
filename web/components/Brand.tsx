// web/components/Brand.tsx
import Image from "next/image";
import styles from "./Brand.module.css";

export function Brand({ tagline, href = "/" }: { tagline?: string; href?: string }) {
  return (
    <a className={styles.brand} href={href}>
      <Image src="/homa/badge.webp" alt="" width={46} height={46} unoptimized priority />
      <span>
        هما{tagline && <span className={styles.tagline}> | {tagline}</span>}
      </span>
    </a>
  );
}
