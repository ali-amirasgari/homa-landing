// web/features/landing/sky/scenery.ts: everything behind the bird, rebuilt when the size changes
import { clamp, createRandom, TAU } from "./math";
import { createSheet, paintGlow } from "./sprites";

export interface SkyDot { x: number; y: number; size: number; alpha: number; speed: number; phase: number }
export interface FallingStar { x: number; depth: number; size: number; speed: number; phase: number; sway: number; swaySpeed: number }
export interface Scenery {
  night: HTMLCanvasElement;
  roofs: HTMLCanvasElement;
  windows: HTMLCanvasElement;
  townHeight: number;
  dots: SkyDot[];
  falling: FallingStar[];
}

function createDots(width: number, height: number): SkyDot[] {
  const random = createRandom(7);
  return Array.from({ length: Math.round(clamp((width * height) / 4200, 120, 380)) }, () => {
    const rank = random();
    return { x: random() * width, y: random() * height * 0.86, size: rank < 0.9 ? 0.5 + rank * 0.7 : 1.4, alpha: rank < 0.9 ? 0.3 + rank * 0.4 : 0.95, speed: 0.6 + random() * 1.4, phase: random() * TAU };
  });
}

/** One star per lane, so they never bunch up or leave a gap. */
function createFallingStars(width: number): FallingStar[] {
  const random = createRandom(41);
  const lanes = Math.round(clamp(width / 44, 13, 34));
  return Array.from({ length: lanes }, (_, lane) => {
    const depth = random();
    return { x: ((lane + 0.15 + random() * 0.7) / lanes) * width, depth, size: 7 + depth * depth * 13, speed: 26 + depth * 44, phase: random(), sway: 5 + random() * 12, swaySpeed: 0.3 + random() * 0.5 };
  });
}

/** Two rows of roofs. The windows are a separate sheet, so that they can light up. */
function createTown(width: number, height: number, scale: number): Pick<Scenery, "roofs" | "windows"> {
  const random = createRandom(23);
  const lamps: { x: number; y: number; front: boolean; warmth: number }[] = [];
  const rows = [
    { color: "#0b1131", base: 0.36, rise: 0.26, density: 0.13 },
    { color: "#060a1f", base: 0.62, rise: 0.26, density: 0.2 },
  ];
  const roofs = createSheet(width * scale, height * scale, (g) => {
    g.scale(scale, scale);
    rows.forEach(({ color, base, rise, density }, row) => {
      g.fillStyle = color;
      for (let x = -10; x < width + 10; ) {
        const w = 16 + random() * 34;
        const y = height * (base - rise * random() ** 1.7 - 0.06 * Math.sin((x / width) * 5 + row));
        g.fillRect(x, y, w + 0.6, height - y);
        if (random() < 0.16) g.fillRect(x + w * 0.45, y - 9 - random() * 8, 1.4, 18);
        for (let a = x + 5; a < x + w - 5; a += 6.5) {
          for (let b = y + 7; b < height - 4; b += 9) if (random() < density) lamps.push({ x: a, y: b, front: row === 1, warmth: random() });
        }
        x += w + (random() < 0.15 ? 4 + random() * 10 : 0);
      }
    });
  });
  const windows = createSheet(width * scale, height * scale, (g) => {
    g.scale(scale, scale);
    for (const { x, y, front, warmth } of lamps) {
      if (!front && y > height * 0.5) continue; // hidden by the front row
      g.fillStyle = `rgba(255,${Math.floor(190 + warmth * 30)},${Math.floor(100 + warmth * 50)},${(front ? 0.5 : 0.28) + warmth * 0.45})`;
      g.fillRect(x, y, 2.4, 3.6);
      if (warmth > 0.86) paintGlow(g, x + 1.2, y + 1.8, 9, [[0, "rgba(255,200,112,.35)"], [1, "rgba(255,200,112,0)"]]);
    }
  });
  return { roofs, windows };
}

export function createScenery(width: number, height: number, scale: number, isTall: boolean): Scenery {
  const townHeight = height * (isTall ? 0.15 : 0.2);
  const night = createSheet(width / 2, height / 2, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#05081a");
    sky.addColorStop(0.5, "#070b22");
    sky.addColorStop(0.8, "#0b1233");
    sky.addColorStop(1, "#232345");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    paintGlow(g, w * 0.5, h * 1.06, w * 0.6, [[0, "rgba(242,181,68,.17)"], [1, "rgba(242,181,68,0)"]]);
  });
  return { night, townHeight, dots: createDots(width, height), falling: createFallingStars(width), ...createTown(width, townHeight, scale) };
}
