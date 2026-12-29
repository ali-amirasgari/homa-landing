// web/features/landing/Opening.tsx
"use client";

import { useCallback, useRef } from "react";
import styles from "./Opening.module.css";
import { clamp, smoothstep } from "./sky/math";
import { useNightSky } from "./sky/use-night-sky";

/** The cover: Homa opens her wings, then on scroll her 24 stars gather as six teams. */
export function Opening() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  // Runs every frame, so it writes styles directly instead of going through React state.
  const followScroll = useCallback((elapsed: number): number => {
    if (!section.current || !cover.current || !story.current) return 0;
    const box = section.current.getBoundingClientRect();
    const target = clamp(-box.top / (box.height - innerHeight));
    progress.current += (target - progress.current) * (1 - Math.exp(-elapsed * 8));
    const leaving = smoothstep(0.06, 0.24, progress.current);
    const arriving = smoothstep(0.42, 0.6, progress.current);
    cover.current.style.opacity = String(1 - leaving);
    cover.current.style.visibility = leaving > 0.98 ? "hidden" : "visible";
    story.current.style.opacity = String(arriving);
    story.current.style.transform = `translateY(${(1 - arriving) * 22}px)`;
    return progress.current;
  }, []);
  useNightSky(canvas, "opening", followScroll);

  return (
    <section ref={section} id="opening" className={styles.opening}>
      <div className={styles.stage}>
        <canvas ref={canvas} className={styles.sky} aria-hidden="true" />
        <div ref={cover} className={styles.cover}>
          <h1>هما</h1>
          <p className={styles.motto}>جایی که استعداد، بال می‌گیرد</p>
          <p className={styles.kind}>هکاتون دانشجویی هوش مصنوعی</p>
          <div className={styles.actions}>
            <a className="btn" href="#join-partner">
              حامی هما شوید
            </a>
            <a className="btn outline" href="#join">
              دانشجو هستم
            </a>
          </div>
        </div>
        <div ref={story} className={styles.story}>
          <h2>۲۴ ستاره، یک آسمان، دو پرواز</h2>
          <p>۲۴ دانشجوی خلاق در شش تیم کنار هم می‌نشینند. دو تیم برنده می‌شوند و سرمایه‌گذاران به ایده‌شان بال می‌دهند.</p>
        </div>
      </div>
    </section>
  );
}
