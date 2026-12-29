// web/features/landing/sky/night-sky.ts
// Homa's night: a light crosses the sky and opens into the bird, whose 24 stars later gather as six teams of four.
import { clamp, easeInOut, easeOut, easeOutBack, lerp, TAU } from "./math";
import { createScenery, type Scenery } from "./scenery";
import { getSprites, type BirdImages, type Sprites } from "./sprites";

export type SkyMode = "opening" | "closing";
type Point = readonly [x: number, y: number];

// The bird's own units. Its picture is 1160 by 1080 and starts at (-80, -160); (500, 380) is the middle.
const PICTURE = { x: -80, y: -160, width: 1160, height: 1080 } as const;
const MIDDLE: Point = [500, 380];
const HEART: Point = [500, 440];
const LEFT_HINGE: Point = [468, 400];
const RIGHT_HINGE: Point = [532, 400];
const WING_TIPS = 9;
const TIPS: readonly Point[] = [
  [241, 400], [194, 353], [155, 297], [124, 235], [104, 170], [93, 103], [94, 38], [106, -23], [127, -77],
  [759, 400], [806, 353], [845, 297], [876, 235], [896, 170], [907, 103], [906, 38], [894, -23], [873, -77],
  [389, 773], [425, 812], [473, 837], [527, 837], [575, 812], [611, 773],
];
const BRIGHTEST = new Set([8, 17]);
const TEAMS = 6;
const TEAM_SIZE = 4;
const WINNERS = new Set([0, 2]);
const RINGS = [
  { radius: 300, alpha: 0.28, dash: [1, 7] },
  { radius: 420, alpha: 0.2, dash: [] },
  { radius: 540, alpha: 0.15, dash: [1, 10] },
  { radius: 670, alpha: 0.1, dash: [] },
];

/** Where everything stands in one frame. */
interface Frame {
  time: number;
  /** 0: the bird is there, 1: it has left the sky to the teams. */
  away: number;
  /** 0: stars on the feathers, 1: teams formed and the winners shining. */
  progress: number;
  fullScale: number;
  scale: number;
  centerX: number;
  centerY: number;
  wingTurn: number;
  wingSqueeze: number;
  toScreen(point: Point): Point;
}

export class NightSky {
  private readonly g: CanvasRenderingContext2D;
  private readonly sprites: Sprites = getSprites();
  private scenery: Scenery | null = null;
  private width = 0;
  private height = 0;
  private pixelRatio = 1;
  private isTall = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly bird: BirdImages,
    private readonly mode: SkyMode,
  ) {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas is not available");
    this.g = context;
  }

  resize(): void {
    const { clientWidth, clientHeight } = this.canvas;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (!clientWidth || !clientHeight) return;
    if (clientWidth === this.width && clientHeight === this.height && pixelRatio === this.pixelRatio && this.scenery) return;
    this.width = clientWidth;
    this.height = clientHeight;
    this.pixelRatio = pixelRatio;
    this.canvas.width = Math.round(clientWidth * pixelRatio);
    this.canvas.height = Math.round(clientHeight * pixelRatio);
    this.isTall = clientWidth < clientHeight * 1.05;
    this.scenery = createScenery(clientWidth, clientHeight, pixelRatio, this.isTall);
  }

  /** `time` is in seconds since the bird was called, `progress` runs from 0 to 1 with the scroll. */
  render(time: number, progress = 0): void {
    const { g, scenery } = this;
    if (!scenery) return;
    const frame = this.createFrame(time, progress);
    g.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    g.globalCompositeOperation = "source-over";
    this.drawBackground(scenery, frame);
    if (this.mode === "opening") this.drawFallingStars(scenery, frame);
    this.drawRadiance(frame);
    this.drawTown(scenery, frame);
    if (this.mode === "opening") this.drawComet(frame);
    this.drawBird(frame);
    this.drawStars(frame);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }

  private createFrame(time: number, progress: number): Frame {
    const { width: W, height: H, isTall } = this;
    const closing = this.mode === "closing";
    const away = closing ? 0 : easeInOut((progress - 0.08) / 0.26);
    const fullScale = (closing ? Math.min(H * 0.5, W * 0.72) : isTall ? Math.min((W * 0.98) / 0.86, H * 0.45) : Math.min(H * 0.76, W * 0.5)) / 1000;
    const scale = fullScale * lerp(0.25, 1, easeOutBack((time - 0.9) / 1.15));
    const centerX = closing || isTall ? W / 2 : W * 0.29;
    const centerY = H * (closing ? 0.3 : isTall ? 0.325 : 0.505);
    const offsetY = centerY + Math.sin(time * 0.8) * 5 * fullScale - away * H * 0.05;
    const opened = clamp((time - 0.9) / 1.1);
    const beat = opened < 1 ? lerp(-1.1, 0, easeOut(opened)) : Math.sin((time - 2) * 1.75) * 0.42 + Math.sin((time - 2) * 0.6) * 0.1;
    return {
      time, away, progress, fullScale, scale, centerX, centerY,
      wingTurn: beat * 0.2,
      wingSqueeze: 1 - 0.05 * Math.abs(beat),
      toScreen: ([x, y]) => [centerX + (x - MIDDLE[0]) * scale, offsetY + (y - MIDDLE[1]) * scale],
    };
  }

  private drawBackground({ night, dots }: Scenery, { time }: Frame): void {
    const { g, width: W, height: H } = this;
    g.globalAlpha = 1;
    g.drawImage(night, 0, 0, W, H);
    g.fillStyle = "#f6efe3";
    for (const dot of dots) {
      g.globalAlpha = dot.alpha * (0.62 + 0.38 * Math.sin(time * dot.speed + dot.phase)) * (1 - (dot.y / H) * 0.7);
      g.fillRect(dot.x - dot.size / 2, dot.y - dot.size / 2, dot.size, dot.size);
    }
  }

  /** Gone before they reach the roofs, and dimmer while the 24 stars are the story. */
  private drawFallingStars({ falling, townHeight }: Scenery, { time, away }: Frame): void {
    const { g } = this;
    const distance = this.height - townHeight * 0.75;
    g.globalCompositeOperation = "lighter";
    for (const star of falling) {
      const way = (star.phase + (time * star.speed) / distance) % 1;
      const x = star.x + Math.sin(time * star.swaySpeed + star.phase * TAU) * star.sway;
      const y = way * distance - 10;
      const alpha = clamp(way / 0.1) * clamp((1 - way) / 0.28) * easeOut(time / 1.5) * (0.6 + 0.4 * star.depth) * (1 - away * 0.45);
      const tail = 14 + star.depth * 34;
      const trail = g.createLinearGradient(0, y - tail, 0, y);
      trail.addColorStop(0, "rgba(255,210,122,0)");
      trail.addColorStop(1, "rgba(255,231,174,.55)");
      g.globalAlpha = alpha * 0.7;
      g.fillStyle = trail;
      g.fillRect(x - 0.6, y - tail, 1.2, tail);
      this.stampStar(x, y, star.size, alpha * (0.8 + 0.2 * Math.sin(time * 2.2 + star.phase * 20)));
    }
    g.globalCompositeOperation = "source-over";
  }

  private drawRadiance({ time, away, scale, fullScale, toScreen }: Frame): void {
    const { g, sprites } = this;
    const strength = easeOut(time - 0.9) * (1 - away);
    if (strength < 0.01) return;
    const [x, y] = toScreen(HEART);
    g.strokeStyle = "#f2b544";
    g.lineCap = "round";
    g.lineWidth = 1;
    RINGS.forEach(({ radius, alpha, dash }, i) => {
      g.globalAlpha = alpha * easeOut((time - 1 - i * 0.14) / 1.1) * (1 - away);
      g.setLineDash(dash);
      g.beginPath();
      g.arc(x, y, radius * fullScale, 0, TAU);
      g.stroke();
    });
    g.setLineDash([]);
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = strength * 0.95;
    g.save();
    g.translate(x, y);
    g.rotate(time * 0.012);
    g.drawImage(sprites.rays, -720 * scale, -720 * scale, 1440 * scale, 1440 * scale);
    g.restore();
    g.globalAlpha = strength;
    g.drawImage(sprites.halo, x - 560 * scale, y - 560 * scale, 1120 * scale, 1120 * scale);
    g.globalCompositeOperation = "source-over";
  }

  private drawTown({ roofs, windows, townHeight }: Scenery, { time }: Frame): void {
    const { g, width: W, height: H } = this;
    g.globalAlpha = 1;
    g.drawImage(roofs, 0, H - townHeight, W, townHeight);
    g.globalAlpha = lerp(0.12, 1, easeInOut((time - 1.1) / 2.2));
    g.drawImage(windows, 0, H - townHeight, W, townHeight);
  }

  /** The light that crosses the sky and opens into Homa. */
  private drawComet({ time, centerX, centerY }: Frame): void {
    const { g, width: W, height: H } = this;
    const way = clamp((time - 0.05) / 1);
    const alpha = 1 - clamp((time - 1) / 0.25);
    if (way <= 0 || alpha <= 0) return;
    const at = (t: number): Point => [lerp(W * 1.03, centerX, t), lerp(H * 0.06, centerY, t) - Math.sin(t * Math.PI) * H * 0.06];
    const [x, y] = at(way);
    const [tailX, tailY] = at(Math.max(0, way - 0.26));
    const trail = g.createLinearGradient(tailX, tailY, x, y);
    trail.addColorStop(0, "rgba(255,210,122,0)");
    trail.addColorStop(1, "#ffe7ae");
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = alpha;
    g.strokeStyle = trail;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(tailX, tailY);
    g.lineTo(x, y);
    g.stroke();
    this.stampStar(x, y, 44, alpha);
    g.globalCompositeOperation = "source-over";
  }

  private drawBird(frame: Frame): void {
    const { g, bird } = this;
    const { time, away, scale, toScreen, wingTurn } = frame;
    const alpha = easeOut((time - 0.9) / 0.5) * (1 - away);
    if (alpha < 0.005) return;
    g.globalAlpha = alpha;
    this.drawWing(bird.left, LEFT_HINGE, -wingTurn, frame);
    this.drawWing(bird.right, RIGHT_HINGE, wingTurn, frame);
    const [x, y] = toScreen([PICTURE.x, PICTURE.y]);
    g.drawImage(bird.core, x, y, PICTURE.width * scale, PICTURE.height * scale);

    g.strokeStyle = "#ffe7ae";
    g.lineWidth = 1;
    g.globalAlpha = alpha * 0.5 * easeOut(time - 2);
    for (const [from, to] of [[0, WING_TIPS], [WING_TIPS, WING_TIPS * 2], [WING_TIPS * 2, TIPS.length]] as const) {
      g.beginPath();
      for (let i = from; i < to; i++) g.lineTo(...this.tipPosition(i, frame));
      g.stroke();
    }
  }

  private drawWing(image: HTMLImageElement, hinge: Point, turn: number, { scale, toScreen, wingSqueeze }: Frame): void {
    const { g } = this;
    g.save();
    g.translate(...toScreen(hinge));
    g.rotate(turn);
    g.scale(scale * wingSqueeze, scale);
    g.drawImage(image, PICTURE.x - hinge[0], PICTURE.y - hinge[1], PICTURE.width, PICTURE.height);
    g.restore();
  }

  /** A feather tip follows its wing; the tail does not move. */
  private tipPosition(index: number, { toScreen, wingTurn, wingSqueeze }: Frame): Point {
    const tip = TIPS[index] ?? MIDDLE;
    if (index >= WING_TIPS * 2) return toScreen(tip);
    const isLeft = index < WING_TIPS;
    const [hingeX, hingeY] = isLeft ? LEFT_HINGE : RIGHT_HINGE;
    const turn = isLeft ? -wingTurn : wingTurn;
    const x = (tip[0] - hingeX) * wingSqueeze;
    const y = tip[1] - hingeY;
    return toScreen([hingeX + x * Math.cos(turn) - y * Math.sin(turn), hingeY + x * Math.sin(turn) + y * Math.cos(turn)]);
  }

  private teamCenter(team: number): Point {
    const { width: W, height: H } = this;
    return this.isTall ? [W * (0.27 + 0.46 * (team % 2)), H * (0.2 + 0.15 * Math.floor(team / 2))] : [W * (0.22 + 0.28 * (team % 3)), H * (0.24 + 0.235 * Math.floor(team / 3))];
  }

  private drawStars(frame: Frame): void {
    const { time, progress, fullScale } = frame;
    const teamRadius = this.isTall ? this.width * 0.095 : Math.min(this.width * 0.038, this.height * 0.072);
    const winning = this.mode === "closing" ? 0 : easeInOut((progress - 0.62) / 0.2);
    this.g.globalCompositeOperation = "lighter";

    const positions = TIPS.map((_, i): Point => {
      const moved = easeInOut((progress - 0.1 - (i % WING_TIPS) * 0.012) / 0.4);
      const [fromX, fromY] = this.tipPosition(i, frame);
      const team = Math.floor(i / TEAM_SIZE);
      const [teamX, teamY] = this.teamCenter(team);
      const angle = ((i % TEAM_SIZE) * Math.PI) / 2 + 0.6 + team * 1.1 + time * 0.03;
      const reach = teamRadius * (0.82 + 0.3 * Math.sin(i * 5.1));
      const x = lerp(fromX, teamX + Math.cos(angle) * reach * 1.15, moved);
      const y = lerp(fromY, teamY + Math.sin(angle) * reach, moved) - Math.sin(moved * Math.PI) * this.height * 0.07;

      const isWinner = WINNERS.has(team);
      const alpha = easeOut((time - 1.9 - (i % WING_TIPS) * 0.07) / 0.5) * (0.86 + 0.14 * Math.sin(time * 1.7 + i * 2.1));
      const size = lerp(46 * fullScale, this.isTall ? 15 : 22, moved) * lerp(1, isWinner ? 1.35 : 0.8, winning);
      this.stampStar(x, y, size, alpha * lerp(1, isWinner ? 1 : 0.5, winning));
      if (BRIGHTEST.has(i) && moved < 0.99) this.stampFlare(x, y, 175 * fullScale, alpha * (1 - moved));
      return [x, y];
    });

    const gathered = easeInOut((progress - 0.42) / 0.14);
    if (gathered > 0.01) for (let team = 0; team < TEAMS; team++) this.drawTeam(positions.slice(team * TEAM_SIZE, (team + 1) * TEAM_SIZE), WINNERS.has(team), teamRadius, gathered, winning);
  }

  private drawTeam(stars: readonly Point[], isWinner: boolean, radius: number, gathered: number, winning: number): void {
    const { g, sprites } = this;
    const x = stars.reduce((sum, star) => sum + star[0], 0) / stars.length;
    const y = stars.reduce((sum, star) => sum + star[1], 0) / stars.length;
    g.globalAlpha = gathered * lerp(0.4, isWinner ? 1 : 0.18, winning);
    g.drawImage(sprites.warmth, x - radius * 2.4, y - radius * 2.4, radius * 4.8, radius * 4.8);
    g.strokeStyle = "#ffd27a";
    g.lineWidth = 1;
    g.globalAlpha = gathered * lerp(0.5, isWinner ? 0.9 : 0.25, winning);
    g.beginPath();
    for (const star of stars) g.lineTo(...star);
    g.closePath();
    g.stroke();
    if (isWinner && winning > 0.01) this.stampFlare(x, y, radius * 2.2, winning * 0.75);
  }

  private stampStar(x: number, y: number, size: number, alpha: number): void {
    this.g.globalAlpha = clamp(alpha);
    this.g.drawImage(this.sprites.star, x - size, y - size, size * 2, size * 2);
  }
  private stampFlare(x: number, y: number, size: number, alpha: number): void {
    this.g.globalAlpha = clamp(alpha);
    this.g.drawImage(this.sprites.flare, x - size, y - size * 0.583, size * 2, size * 1.167);
  }
}
