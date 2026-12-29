// web/features/landing/Closing.tsx
"use client";

import { useRef } from "react";
import styles from "./Closing.module.css";
import { useNightSky } from "./sky/use-night-sky";

export function Closing() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useNightSky(canvas, "closing");
  return (
    <section id="closing" className={styles.closing}>
      <canvas ref={canvas} className={styles.sky} aria-hidden="true" />
      <div className={styles.words}>
        <h2>هما فقط یک مسابقه نیست.</h2>
        <p>هر هکاتون هما پنجره‌ای است رو به زندگی؛ رو به آینده‌ای روشن‌تر.</p>
        <div className={styles.actions}>
          <a className="btn" href="#join-partner">
            حامی هما شوید
          </a>
          <a className="btn outline" href="#join">
            دانشجو هستم
          </a>
        </div>
      </div>
    </section>
  );
}
