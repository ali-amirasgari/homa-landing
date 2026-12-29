// web/features/landing/sky/use-night-sky.ts
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { NightSky, type SkyMode } from "./night-sky";
import { loadBird } from "./sprites";

const SETTLED_SECONDS = 9;

/**
 * Paints the sky while it is on screen. `onFrame` returns the scroll progress for this frame.
 * With "reduce motion" it paints one finished picture and never asks for progress.
 */
export function useNightSky(canvasRef: RefObject<HTMLCanvasElement | null>, mode: SkyMode, onFrame?: (elapsed: number) => number): void {
  const frameCallback = useRef(onFrame);
  useEffect(() => {
    frameCallback.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stillness = matchMedia("(prefers-reduced-motion: reduce)");
    let sky: NightSky | null = null;
    let cancelled = false;
    let isVisible = false;
    let request = 0;
    let started: number | null = null;
    let previous = 0;

    const paint = (now: number): void => {
      started ??= now;
      const elapsed = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      sky?.render((now - started) / 1000, frameCallback.current?.(elapsed) ?? 0);
      request = requestAnimationFrame(paint);
    };
    const stop = (): void => cancelAnimationFrame(request);
    const refresh = (): void => {
      stop();
      if (!sky) return;
      if (stillness.matches) sky.render(SETTLED_SECONDS);
      else if (isVisible) request = requestAnimationFrame(paint);
    };

    const visibility = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? false;
        refresh();
      },
      { threshold: 0.02 },
    );
    const size = new ResizeObserver(() => {
      sky?.resize();
      if (stillness.matches) refresh();
    });

    loadBird()
      .then((bird) => {
        if (cancelled) return;
        sky = new NightSky(canvas, bird, mode);
        sky.resize();
        size.observe(canvas);
        visibility.observe(canvas);
        stillness.addEventListener("change", refresh);
      })
      .catch((error: unknown) => console.error("The night sky could not start", error)); // the page stays readable on its dark background

    return () => {
      cancelled = true;
      stop();
      size.disconnect();
      visibility.disconnect();
      stillness.removeEventListener("change", refresh);
    };
  }, [canvasRef, mode]);
}
