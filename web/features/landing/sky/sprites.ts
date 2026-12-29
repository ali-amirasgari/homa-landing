// web/features/landing/sky/sprites.ts: light painted once, then stamped every frame
import { createRandom, TAU } from "./math";

export type Paint = (g: CanvasRenderingContext2D, width: number, height: number) => void;
type Stop = readonly [offset: number, color: string];

export function createSheet(width: number, height: number, paint: Paint): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const g = canvas.getContext("2d");
  if (g) paint(g, canvas.width, canvas.height);
  return canvas;
}

export function paintGlow(g: CanvasRenderingContext2D, x: number, y: number, radius: number, stops: readonly Stop[]): void {
  const gradient = g.createRadialGradient(x, y, 0, x, y, radius);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  g.fillStyle = gradient;
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function paintSpark(g: CanvasRenderingContext2D, x: number, y: number, radius: number): void {
  const inner = radius * 0.15 * Math.SQRT2;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const reach = i % 2 ? inner : radius;
    g.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
  }
  g.closePath();
  g.fill();
}

function paintBeam(g: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
  const beam = width > height ? g.createLinearGradient(x, 0, x + width, 0) : g.createLinearGradient(0, y, 0, y + height);
  beam.addColorStop(0, "rgba(255,231,174,0)");
  beam.addColorStop(0.5, "#fff");
  beam.addColorStop(1, "rgba(255,231,174,0)");
  g.fillStyle = beam;
  g.fillRect(x, y, width, height);
}

const paintStar: Paint = (g) => {
  paintGlow(g, 80, 80, 80, [[0, "rgba(255,255,255,.95)"], [0.16, "rgba(255,231,174,.6)"], [0.5, "rgba(242,181,68,.16)"], [1, "rgba(242,181,68,0)"]]);
  g.fillStyle = "#fff";
  paintSpark(g, 80, 80, 38);
};
const paintFlare: Paint = (g) => {
  paintGlow(g, 360, 210, 200, [[0, "#fff"], [0.14, "rgba(255,231,174,.75)"], [0.45, "rgba(242,181,68,.2)"], [1, "rgba(242,181,68,0)"]]);
  paintBeam(g, 15, 207.5, 690, 5);
  paintBeam(g, 357.5, 5, 5, 410);
  g.fillStyle = "#fff";
  paintSpark(g, 360, 210, 78);
};
const paintRays: Paint = (g, width) => {
  const random = createRandom(5);
  const c = width / 2;
  const count = 60;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + random() * 0.06;
    const length = c * (0.8 + random() * 0.2);
    const spread = 0.008 + random() * 0.013;
    const ray = g.createRadialGradient(c, c, 0, c, c, length);
    ray.addColorStop(0, `rgba(255,231,174,${0.1 + random() * 0.16})`);
    ray.addColorStop(0.5, "rgba(242,181,68,.045)");
    ray.addColorStop(1, "rgba(242,181,68,0)");
    g.fillStyle = ray;
    g.beginPath();
    g.moveTo(c, c);
    g.lineTo(c + Math.cos(angle - spread) * length, c + Math.sin(angle - spread) * length);
    g.lineTo(c + Math.cos(angle + spread) * length, c + Math.sin(angle + spread) * length);
    g.fill();
  }
};

export interface Sprites {
  star: HTMLCanvasElement;
  flare: HTMLCanvasElement;
  rays: HTMLCanvasElement;
  halo: HTMLCanvasElement;
  warmth: HTMLCanvasElement;
}
let sprites: Sprites | null = null;

/** Shared by both skies on the page. */
export const getSprites = (): Sprites =>
  (sprites ??= {
    star: createSheet(160, 160, paintStar),
    flare: createSheet(720, 420, paintFlare),
    rays: createSheet(1100, 1100, paintRays),
    halo: createSheet(700, 700, (g) => paintGlow(g, 350, 350, 350, [[0, "rgba(255,244,214,.55)"], [0.16, "rgba(255,210,122,.3)"], [0.45, "rgba(242,181,68,.1)"], [1, "rgba(242,181,68,0)"]])),
    warmth: createSheet(400, 400, (g) => paintGlow(g, 200, 200, 200, [[0, "rgba(242,181,68,.34)"], [0.4, "rgba(242,181,68,.12)"], [1, "rgba(242,181,68,0)"]])),
  });

export interface BirdImages {
  left: HTMLImageElement;
  right: HTMLImageElement;
  core: HTMLImageElement;
}
let bird: Promise<BirdImages> | null = null;

const loadImage = async (name: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.src = `/homa/${name}.webp`;
  await image.decode();
  return image;
};
export const loadBird = (): Promise<BirdImages> =>
  (bird ??= Promise.all([loadImage("left"), loadImage("right"), loadImage("core")]).then(([left, right, core]) => ({ left, right, core })));
