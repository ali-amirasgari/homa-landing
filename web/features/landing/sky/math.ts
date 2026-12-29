// web/features/landing/sky/math.ts
export const TAU = Math.PI * 2;
export const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));
export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;
export const smoothstep = (from: number, to: number, value: number): number => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number): number => 1 - (1 - clamp(t)) ** 3;
export const easeInOut = (t: number): number => {
  const x = clamp(t);
  return x * x * x * (x * (6 * x - 15) + 10);
};
/** Goes slightly past the end and settles back. */
export const easeOutBack = (t: number): number => {
  const x = clamp(t) - 1;
  return 1 + 2.2 * x ** 3 + 1.2 * x * x;
};
/** Seeded, so that the sky looks the same after every resize. */
export const createRandom = (seed: number): (() => number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};
