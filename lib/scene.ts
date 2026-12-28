import { FLYER, type Sprite } from "./sprites";

/**
 * The riverfront at the top of the page: Ahmedabad in pixels, and a small kite game.
 * Everything is drawn on a tiny canvas that CSS scales up, so one unit here is one fat pixel.
 */

export type Mode = "night" | "day";

interface Palette {
  sky: string[];
  far: string;
  buildings: string[];
  shade: string;
  window: string;
  windowOff: string;
  stone: string;
  stoneShade: string;
  bank: string;
  bankLine: string;
  water: string;
  glint: string;
  cloud: string;
  terrace: string;
  terraceShade: string;
  terraceLine: string;
  string: string;
  ground: string;
}

const PALETTES: Record<Mode, Palette> = {
  night: {
    sky: ["#1b1931", "#232044", "#332a5a", "#4d3670", "#74447c", "#a5557b", "#d6706f", "#f09a72", "#f6c177"],
    far: "#7a4878",
    buildings: ["#3d2f5e", "#352a55", "#46345f", "#3a2e63", "#4b3560"],
    shade: "#2a2246",
    window: "#f6c177",
    windowOff: "#2b2347",
    stone: "#5b3f63",
    stoneShade: "#432f56",
    bank: "#2a2446",
    bankLine: "#584a7c",
    water: "#1d1a35",
    glint: "#f6c177",
    cloud: "#5d3d74",
    terrace: "#3b3259",
    terraceShade: "#2b2545",
    terraceLine: "#6a5c90",
    string: "#e0def4",
    ground: "#232136",
  },
  day: {
    sky: ["#4a9fdc", "#5cadE4", "#72bbea", "#8bc9ef", "#a5d6f3", "#bfe2f5", "#d8ecf4", "#ecf2ee", "#fdf0d8"],
    far: "#b5cde4",
    buildings: ["#f2a48c", "#f7cf86", "#e8879a", "#a9d8c4", "#f3e3cf", "#93b9e0"],
    shade: "#6f6a94",
    window: "#5d6590",
    windowOff: "#7d86ad",
    stone: "#d9a273",
    stoneShade: "#a96f52",
    bank: "#c9c4d8",
    bankLine: "#ffffff",
    water: "#3f8fc4",
    glint: "#ffffff",
    cloud: "#ffffff",
    terrace: "#e2866f",
    terraceShade: "#b85f56",
    terraceLine: "#f8d3b5",
    string: "#3b3862",
    ground: "#f1f3fb",
  },
};

const KITES: [string, string][] = [
  ["#eb6f92", "#ffffff"],
  ["#9ccfd8", "#26688a"],
  ["#c4a7e7", "#5b3f8a"],
  ["#3e8fb0", "#f6f1ff"],
  ["#ea5a4f", "#2b2347"],
  ["#5fc08a", "#fff7d6"],
];
const CANOPY = ["#eb5f6f", "#f58f4f", "#f6c14f", "#5fc08a", "#3fa5c9", "#8a6fd0"];
const GOLD: [string, string] = ["#f6c177", "#232136"];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)] / 16;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface Kite {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  anchorX: number;
  anchorY: number;
  phase: number;
  speed: number;
  colours: [string, string];
  pattern: number;
  tilt: number;
  spin: number;
  vx: number;
  vy: number;
  state: "up" | "cut" | "gone";
  back: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  colour: string;
}

export interface SceneEvents {
  /** A kite was cut, at this place in CSS pixels. */
  onCut(x: number, y: number): void;
}

const FRAME = 1000 / 30;

export class Scene {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly still = document.createElement("canvas");
  private readonly front = document.createElement("canvas");
  private w = 0;
  private h = 0;
  private scale = 3;
  private water = 0;
  private mode: Mode = "night";
  private kites: Kite[] = [];
  private sparks: Spark[] = [];
  private clouds: { x: number; y: number; w: number; v: number }[] = [];
  private stars: { x: number; y: number; p: number }[] = [];
  private roofs: { x: number; y: number }[] = [];
  private me = { x: 0, y: 0, px: 0, py: 0, tilt: 0 };
  private hand = { x: 0, y: 0 };
  private flyerX = 30;
  private aim: { x: number; y: number } | null = null;
  private keys = new Set<string>();
  private raf = 0;
  private last = 0;
  private t = 0;
  private busy = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly events: SceneEvents,
  ) {
    this.ctx = canvas.getContext("2d")!;
  }

  /** Where the moon or the sun is, in CSS pixels. */
  get light() {
    return { x: Math.round(this.w * 0.8) * this.scale, y: this.lightY * this.scale };
  }

  /** Low enough to clear the logo and the clock, which sit over the sky. */
  private get lightY() {
    return Math.max(Math.round(this.h * 0.2), Math.round(84 / this.scale));
  }

  resize(cssWidth: number, cssHeight: number, flyerCssX: number) {
    this.scale = cssWidth < 640 ? 2 : 3;
    this.w = Math.ceil(cssWidth / this.scale);
    this.h = Math.ceil(cssHeight / this.scale);
    this.flyerX = Math.round(flyerCssX / this.scale);
    for (const c of [this.canvas, this.still, this.front]) {
      c.width = this.w;
      c.height = this.h;
    }
    this.canvas.style.width = `${this.w * this.scale}px`;
    this.canvas.style.height = `${this.h * this.scale}px`;
    this.water = Math.round(this.h * 0.7);
    this.paintStill();
    this.fillSky();
    this.me.x = this.me.px = this.w * 0.42;
    this.me.y = this.me.py = this.h * 0.24;
    this.draw();
  }

  setMode(mode: Mode) {
    this.mode = mode;
    if (!this.w) return;
    this.paintStill();
    this.draw();
  }

  setBusy(busy: boolean) {
    this.busy = busy;
    const want = this.wanted();
    while (this.kites.length < want) this.kites.push(this.newKite(this.kites.length));
  }

  aimAt(cssX: number, cssY: number) {
    this.aim = { x: cssX / this.scale, y: Math.min(cssY / this.scale, this.water - 6) };
  }

  release() {
    this.aim = null;
  }

  key(name: string, down: boolean) {
    if (down) this.keys.add(name);
    else this.keys.delete(name);
  }

  celebrate() {
    for (let i = 0; i < 5; i++) {
      this.burst(this.w * (0.2 + Math.random() * 0.6), this.h * (0.12 + Math.random() * 0.3), 26);
    }
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      const gap = now - this.last;
      if (gap < FRAME - 2) return;
      this.last = now;
      const dt = Math.min(gap, 100) / 1000;
      this.t += dt;
      this.step(dt);
      this.draw();
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  // ---- the kites ----

  private wanted() {
    const usual = Math.max(3, Math.min(9, Math.round(this.w / 60)));
    return this.busy ? usual + 4 : usual;
  }

  private fillSky() {
    const r = seeded(11);
    this.kites = Array.from({ length: this.wanted() }, (_, i) => this.newKite(i, r));
    this.stars = Array.from({ length: Math.round(this.w / 7) }, () => ({
      x: Math.floor(r() * this.w),
      y: Math.floor(r() * this.h * 0.36),
      p: r() * 7,
    }));
    this.clouds = Array.from({ length: Math.max(3, Math.round(this.w / 90)) }, () => ({
      x: r() * this.w,
      y: Math.round(this.h * (0.08 + r() * 0.3)),
      w: 14 + r() * 22,
      v: 0.8 + r() * 1.4,
    }));
  }

  private newKite(i: number, r: () => number = Math.random): Kite {
    const n = this.wanted();
    // Spread evenly at rest; anywhere at all during a round.
    const homeX = this.w * (this.busy ? 0.06 + 0.88 * r() : 0.08 + (0.88 * ((i % n) + 0.2 + r() * 0.6)) / n);
    const top = 58 / this.scale;
    const homeY = top + r() * (this.h * 0.42 - top);
    const roof = this.roofs.length
      ? this.roofs.reduce((a, b) =>
          Math.abs(b.x - homeX - 14) < Math.abs(a.x - homeX - 14) ? b : a,
        )
      : { x: homeX + 14, y: this.water - 12 };
    return {
      x: homeX,
      y: homeY,
      homeX,
      homeY,
      anchorX: roof.x,
      anchorY: roof.y,
      phase: r() * 7,
      speed: 0.5 + r() * 0.6,
      colours: KITES[i % KITES.length],
      pattern: i % 4,
      tilt: 0,
      spin: 0,
      vx: 0,
      vy: 0,
      state: "up",
      back: 0,
    };
  }

  private step(dt: number) {
    const { me } = this;
    me.px = me.x;
    me.py = me.y;

    if (this.keys.size) {
      const at = this.aim ?? { x: me.x, y: me.y };
      const v = 130 * dt;
      if (this.keys.has("ArrowLeft")) at.x -= v;
      if (this.keys.has("ArrowRight")) at.x += v;
      if (this.keys.has("ArrowUp")) at.y -= v;
      if (this.keys.has("ArrowDown")) at.y += v;
      this.aim = {
        x: Math.max(4, Math.min(this.w - 4, at.x)),
        y: Math.max(6, Math.min(this.water - 6, at.y)),
      };
    }
    const idle = {
      x: this.w * 0.42 + Math.sin(this.t * 0.5) * this.w * 0.05,
      y: this.h * 0.24 + Math.sin(this.t * 0.9) * 5,
    };
    const to = this.aim ?? idle;
    const pull = 1 - Math.exp(-dt * (this.aim ? 9 : 1.6));
    me.x += (to.x - me.x) * pull;
    me.y += (to.y + Math.sin(this.t * 3) * 1.2 - me.y) * pull;
    me.tilt += (Math.max(-0.8, Math.min(0.8, (me.x - me.px) * 0.12)) - me.tilt) * 0.25;

    for (const [i, k] of this.kites.entries()) {
      if (k.state === "up") {
        const a = this.t * k.speed + k.phase;
        k.x = k.homeX + Math.sin(a) * 9 + Math.sin(a * 2.3) * 3;
        k.y = k.homeY + Math.cos(a * 1.4) * 5;
        k.tilt = Math.cos(a) * 0.35;
        if (this.aim && this.crosses(k)) this.cut(k);
      } else if (k.state === "cut") {
        k.vy += 9 * dt;
        k.x += (k.vx + Math.sin(this.t * 4 + k.phase) * 10) * dt;
        k.y += k.vy * dt;
        k.tilt += k.spin * dt;
        if (k.y > this.water || k.x > this.w + 10) {
          k.state = "gone";
          k.back = this.t + (this.busy ? 0.5 : 2.5) + Math.random() * 1.5;
        }
      } else if (this.t > k.back) {
        if (i >= this.wanted()) this.kites.splice(i, 1);
        else this.kites[i] = this.newKite(i);
      }
    }

    for (const s of this.sparks) {
      s.vy += 26 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);

    for (const c of this.clouds) {
      c.x += c.v * dt;
      if (c.x - c.w > this.w) c.x = -c.w;
    }
  }

  /** True when the gold kite touched this kite, or swept across its string, since the last frame. */
  private crosses(k: Kite) {
    const { me } = this;
    if (Math.hypot(me.x - k.x, me.y - k.y) < 7) return true;
    if (Math.hypot(me.x - me.px, me.y - me.py) < 1.5) return false;
    let ax = k.x;
    let ay = k.y;
    for (let i = 1; i <= 6; i++) {
      const [bx, by] = this.along(k.x, k.y, k.anchorX, k.anchorY, i / 6);
      if (by < this.water - 18 && meet(me.px, me.py, me.x, me.y, ax, ay, bx, by)) return true;
      ax = bx;
      ay = by;
    }
    return false;
  }

  private cut(k: Kite) {
    k.state = "cut";
    k.vx = 14 + Math.random() * 16;
    k.vy = -10;
    k.spin = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3);
    this.burst(k.x, k.y, 12, k.colours[0]);
    this.events.onCut(k.x * this.scale, k.y * this.scale);
  }

  private burst(x: number, y: number, n: number, colour?: string) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const v = 14 + Math.random() * 22;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 0.5 + Math.random() * 0.7,
        colour: colour ?? CANOPY[i % CANOPY.length],
      });
    }
  }

  // ---- drawing ----

  private dot(x: number, y: number, colour: string, w = 1, h = 1, ctx = this.ctx) {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  private sprite(ctx: CanvasRenderingContext2D, s: Sprite, x: number, y: number, map: Record<string, string>) {
    s.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = map[row[i]];
        if (c) this.dot(x + i, y + j, c, 1, 1, ctx);
      }
    });
  }

  /** A point on a kite string, which hangs a little. */
  private along(x0: number, y0: number, x1: number, y1: number, t: number): [number, number] {
    const sag = Math.min(16, Math.abs(x1 - x0) * 0.14 + 3);
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag];
  }

  private drawString(x0: number, y0: number, x1: number, y1: number, alpha: number, lanterns: boolean) {
    const { ctx } = this;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1);
    ctx.globalAlpha = alpha;
    for (let i = 0; i <= n; i++) {
      const [x, y] = this.along(x0, y0, x1, y1, i / n);
      this.dot(x, y, PALETTES[this.mode].string);
    }
    ctx.globalAlpha = 1;
    // Tukkal: paper lanterns sent up the string after dark.
    if (lanterns) {
      for (const t of [0.22, 0.36, 0.5]) {
        const [x, y] = this.along(x0, y0, x1, y1, t);
        ctx.globalAlpha = 0.25;
        this.dot(x - 2, y - 1, "#f6a35f", 5, 5);
        ctx.globalAlpha = 1;
        this.dot(x - 1, y, "#f08a4f", 3, 3);
        this.dot(x, y + 1, "#ffe7ae");
      }
    }
  }

  private drawKite(x: number, y: number, tilt: number, colours: [string, string], pattern: number, big = false) {
    const r = big ? 8 : 6;
    const cos = Math.cos(-tilt);
    const sin = Math.sin(-tilt);
    const reach = r + 4;
    for (let j = -reach; j <= reach; j++) {
      for (let i = -reach; i <= reach; i++) {
        const u = i * cos - j * sin;
        const v = i * sin + j * cos;
        let c = "";
        if (Math.abs(u) + Math.abs(v) <= r) {
          const alt =
            pattern === 0 ? u > 0
            : pattern === 1 ? u * v > 0
            : pattern === 2 ? u * u + v * v < 7
            : pattern === 3 ? v < -r * 0.3
            : Math.abs(Math.abs(u) * 1.6 + v - 1) < 1.1 && v > -4 && v < 3;
          c = alt ? colours[1] : colours[0];
        } else if (v > r - 1 && v <= r + 2 && Math.abs(u) <= (v - r + 1) * 0.9) c = colours[1];
        if (c) this.dot(x + i, y + j, c);
      }
    }
  }

  private draw() {
    const { ctx, w, h, water, t } = this;
    const p = PALETTES[this.mode];
    ctx.drawImage(this.still, 0, 0);

    if (this.mode === "night") {
      for (const s of this.stars) {
        const b = Math.sin(t * 1.5 + s.p);
        if (b > -0.4) this.dot(s.x, s.y, b > 0.75 ? "#ffffff" : "#8f86b8");
      }
    }
    ctx.globalAlpha = this.mode === "night" ? 0.55 : 0.92;
    for (const c of this.clouds) {
      const x = c.x - c.w / 2;
      this.dot(x, c.y, p.cloud, c.w, 2);
      this.dot(x + c.w * 0.16, c.y - 2, p.cloud, c.w * 0.6, 2);
      this.dot(x + c.w * 0.3, c.y - 4, p.cloud, c.w * 0.28, 2);
    }
    ctx.globalAlpha = 1;
    // The skyline sits in front of the clouds.
    ctx.drawImage(this.front, 0, 0, w, water, 0, 0, w, water);

    this.drawWater(p);

    for (const k of this.kites) {
      if (k.state === "up") this.drawString(k.x, k.y, k.anchorX, k.anchorY, 0.4, this.mode === "night" && k.pattern % 2 === 0);
    }
    this.drawString(this.me.x, this.me.y, this.hand.x, this.hand.y, 0.85, false);
    for (const k of this.kites) if (k.state !== "gone") this.drawKite(k.x, k.y, k.tilt, k.colours, k.pattern);
    this.drawKite(this.me.x, this.me.y, this.me.tilt, GOLD, 4, true);

    for (const s of this.sparks) this.dot(s.x, s.y, s.colour);

    ctx.drawImage(this.front, 0, water, w, h - water, 0, water, w, h - water);
  }

  private drawWater(p: Palette) {
    const { ctx, w, h, water, t } = this;
    const depth = h - water;
    ctx.fillStyle = p.water;
    ctx.fillRect(0, water, w, depth);
    // Mirror what is above the bank, one row at a time, each row nudged by the ripples.
    for (let y = 0; y < depth; y++) {
      const from = water - 1 - Math.round(y * 1.7);
      if (from < 0) break;
      const push = Math.round(Math.sin(y * 0.85 + t * 1.8) * (0.6 + y * 0.09));
      ctx.globalAlpha = Math.max(0.12, 0.62 - (y / depth) * 0.42);
      ctx.drawImage(this.canvas, 0, from, w, 1, push, water + y, w, 1);
    }
    ctx.globalAlpha = 1;
    // Light on the water, under the sun or moon and scattered elsewhere.
    const lx = this.light.x / this.scale;
    for (let y = 2; y < depth; y += 2) {
      const on = Math.sin(y * 1.9 + t * 2.1);
      const span = 2 + y * 0.35;
      if (on > -0.3) this.dot(lx - span / 2 + Math.sin(y + t) * 2, water + y, p.glint, Math.ceil(span * (0.5 + on * 0.5)), 1);
    }
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < w / 16; i++) {
      const y = 2 + ((i * 7) % Math.max(1, depth - 4));
      if (Math.sin(t * 1.3 + i * 2.4) > 0.55) this.dot((i * 37 + t * 2) % w, water + y, p.glint, 3, 1);
    }
    ctx.globalAlpha = 1;
    // A boat, in no hurry.
    const bx = ((t * 3 + w * 0.55) % (w + 40)) - 20;
    const by = water + Math.round(depth * 0.3) + (Math.sin(t * 1.6) > 0 ? 0 : 1);
    this.dot(bx, by, "#eb6f92", 15, 2);
    this.dot(bx + 1, by + 2, "#7a3650", 12, 1);
    this.dot(bx + 3, by - 4, "#f3e3cf", 8, 1);
    this.dot(bx + 4, by - 3, "#584a7c", 1, 3);
    this.dot(bx + 9, by - 3, "#584a7c", 1, 3);
    if (this.mode === "night") this.dot(bx + 6, by - 3, "#ffe7ae", 1, 2);
  }

  /** Paints everything that never moves: sky and light on one layer, city and terrace on another. */
  private paintStill() {
    const { w, h, water } = this;
    const p = PALETTES[this.mode];
    const night = this.mode === "night";
    const sky = this.still.getContext("2d")!;
    const n = p.sky.length;
    for (let y = 0; y < h; y++) {
      const v = Math.min(1, y / water) * (n - 1);
      const i = Math.floor(v);
      sky.fillStyle = p.sky[i];
      sky.fillRect(0, y, w, 1);
      if (i + 1 >= n) continue;
      sky.fillStyle = p.sky[i + 1];
      // Dither only the middle of each band, so the bands stay visible.
      const mix = Math.max(0, Math.min(1, (v - i - 0.3) / 0.7));
      for (let x = 0; x < w; x++) if (bayer(x, y) < mix) sky.fillRect(x, y, 1, 1);
    }
    const lx = Math.round(w * 0.8);
    const ly = this.lightY;
    disc(sky, lx, ly, 13, night ? "rgba(246,193,119,.12)" : "rgba(255,247,214,.35)");
    disc(sky, lx, ly, 9, night ? "#ffe7b8" : "#fff3b0");
    if (night) {
      disc(sky, lx - 3, ly - 2, 2, "#f0cf98");
      disc(sky, lx + 3, ly + 3, 1, "#f0cf98");
      disc(sky, lx + 3, ly - 4, 1, "#f0cf98");
    }

    const c = this.front.getContext("2d")!;
    c.clearRect(0, 0, w, h);
    const r = seeded(29);
    const base = water - 4;

    for (let x = -4; x < w; ) {
      const bw = 8 + Math.floor(r() * 14);
      const bh = 16 + Math.floor(r() * h * 0.17);
      this.dot(x, base - bh, p.far, bw, bh, c);
      if (r() > 0.6) this.dot(x + bw / 2, base - bh - 5, p.far, 1, 5, c);
      x += bw + (r() > 0.75 ? 3 : 0);
    }

    this.roofs = [];
    const gate = Math.round(w * 0.27);
    for (let x = -3, i = 0; x < w; i++) {
      const bw = 13 + Math.floor(r() * 13);
      const bh = 10 + Math.floor(r() * h * 0.13);
      const low = x + bw > gate - 34 && x < gate + 36 ? Math.min(bh, 9) : bh;
      this.house(c, x, base, bw, low, p.buildings[(i * 3 + Math.floor(r() * 2)) % p.buildings.length], p, r);
      this.roofs.push({ x: x + Math.floor(bw / 2), y: base - low });
      x += bw + 1;
    }
    this.minarets(c, gate, base, p);

    this.dot(0, base, p.bank, w, 4, c);
    this.dot(0, base, p.bankLine, w, 1, c);
    for (let x = 3; x < w; x += 9) this.dot(x, base + 2, p.bankLine, 4, 1, c);

    this.bridge(c, p, night);
    this.terrace(c, p, night);

    // Let the river dissolve into the page.
    const fade = 9;
    for (let y = 0; y < fade; y++) {
      for (let x = 0; x < w; x++) {
        if (bayer(x, y) < (y + 1) / fade) this.dot(x, h - fade + y, p.ground, 1, 1, c);
      }
    }
  }

  private house(c: CanvasRenderingContext2D, x: number, base: number, w: number, h: number, colour: string, p: Palette, r: () => number) {
    const top = base - h;
    this.dot(x, top, colour, w, h, c);
    this.dot(x + w - 2, top, p.shade, 2, h, c);
    this.dot(x - 1, top, p.shade, w + 2, 1, c);
    for (let y = top + 4; y < base - 3; y += 6) {
      for (let i = x + 3; i < x + w - 4; i += 5) this.dot(i, y, r() > 0.45 ? p.window : p.windowOff, 2, 3, c);
    }
    const what = r();
    if (what < 0.35) {
      // The black water tank on every roof in the city.
      this.dot(x + 3, top - 4, "#2a2740", 5, 4, c);
      this.dot(x + 4, top - 5, "#2a2740", 3, 1, c);
    } else if (what < 0.55) {
      this.dot(x + w - 6, top - 7, p.shade, 1, 7, c);
      this.dot(x + w - 8, top - 6, p.shade, 5, 1, c);
      this.dot(x + w - 7, top - 4, p.shade, 3, 1, c);
    } else if (what < 0.75) {
      this.dot(x + 2, top - 5, colour, 7, 5, c);
      this.dot(x + 4, top - 3, p.shade, 2, 3, c);
    }
  }

  /** The old city: two carved minarets with a three-arched gate between them. */
  private minarets(c: CanvasRenderingContext2D, x: number, base: number, p: Palette) {
    const tall = Math.min(52, Math.round(this.h * 0.4));
    this.dot(x - 20, base - 19, p.stone, 41, 19, c);
    this.dot(x - 21, base - 20, p.stoneShade, 43, 1, c);
    for (let i = x - 19; i < x + 20; i += 4) this.dot(i, base - 22, p.stone, 2, 2, c);
    for (const [ax, r] of [[x - 13, 3], [x, 5], [x + 13, 3]]) {
      disc(c, ax, base - r - 6, r, p.stoneShade);
      this.dot(ax - r, base - r - 6, p.stoneShade, r * 2 + 1, r + 6, c);
    }
    for (const mx of [x - 26, x + 26]) {
      this.dot(mx - 2, base - tall, p.stone, 5, tall, c);
      this.dot(mx + 2, base - tall, p.stoneShade, 1, tall, c);
      for (const at of [0.25, 0.5, 0.75, 1]) {
        const y = base - Math.round(tall * at);
        this.dot(mx - 4, y, p.stone, 9, 2, c);
        this.dot(mx - 3, y + 2, p.stoneShade, 7, 1, c);
      }
      this.dot(mx - 1, base - tall - 4, p.stone, 3, 4, c);
      this.dot(mx, base - tall - 7, p.stone, 1, 3, c);
      for (let y = base - tall + 8; y < base - 4; y += 6) this.dot(mx, y, p.window, 1, 2, c);
    }
  }

  /** Atal Bridge, whose roof is made of coloured panels like kites. */
  private bridge(c: CanvasRenderingContext2D, p: Palette, night: boolean) {
    const span = Math.min(210, Math.round(this.w * 0.56));
    const x0 = Math.round(this.w * 0.96) - span;
    const deck = this.water - 7;
    const steel = night ? "#cfc9ea" : "#ffffff";
    const high = Math.min(24, this.h * 0.2);
    for (let i = 0; i <= span; i++) {
      const t = i / span;
      const rise = Math.sin(t * Math.PI) * (0.62 + 0.38 * Math.sin(t * Math.PI * 3 + 0.5));
      const top = deck - 5 - Math.round(rise * high);
      const thick = 3 + Math.round(rise * 5);
      for (let j = 0; j < thick; j++) {
        const panel = Math.floor((i + j) / 7) + Math.floor((i - j + 70) / 7);
        this.dot(x0 + i, top + j, CANOPY[panel % CANOPY.length], 1, 1, c);
      }
      this.dot(x0 + i, top - 1, steel, 1, 1, c);
      if (i % 10 === 0) for (let y = top + thick; y < deck; y++) this.dot(x0 + i, y, steel, 1, 1, c);
      if (night && i % 10 === 5) this.dot(x0 + i, deck - 2, "#ffe7ae", 1, 2, c);
    }
    this.dot(x0 - 6, deck, steel, span + 12, 2, c);
    this.dot(x0 - 6, deck + 2, night ? "#584a7c" : "#8a86ab", span + 12, 1, c);
    for (const t of [0.12, 0.37, 0.63, 0.88]) {
      const px = x0 + Math.round(span * t);
      for (let y = 0; y < 5; y++) {
        this.dot(px - 5 + y, deck + 3 + y, steel, 2, 1, c);
        this.dot(px + 4 - y, deck + 3 + y, steel, 2, 1, c);
      }
    }
  }

  /** The near rooftop, with someone flying the gold kite from it. */
  private terrace(c: CanvasRenderingContext2D, p: Palette, night: boolean) {
    const right = this.flyerX + 34;
    const top = this.water + Math.round((this.h - this.water) * 0.36);
    this.dot(0, top, p.terrace, right, this.h - top, c);
    this.dot(0, top, p.terraceLine, right + 2, 2, c);
    this.dot(right - 3, top + 2, p.terraceShade, 3, this.h - top, c);
    for (let y = top + 6, k = 0; y < this.h; y += 4, k++) {
      for (let x = (k % 2) * 5 - 2; x < right - 5; x += 10) this.dot(x, y, p.terraceShade, 7, 1, c);
    }
    const y = top - FLYER.length;
    this.sprite(c, FLYER, this.flyerX, y, {
      h: "#17151f",
      s: "#d6a581",
      g: "#17151f",
      k: night ? "#666b8f" : "#3a3d52",
      j: night ? "#7f9fd6" : "#5f86c4",
      w: "#f4f1ff",
    });
    this.hand = { x: this.flyerX + 9, y: y + 2 };
    // The firki that holds the spare string, and a cup of chai.
    this.dot(this.flyerX - 9, top - 4, "#eb6f92", 5, 4, c);
    this.dot(this.flyerX - 11, top - 3, "#7a3650", 9, 1, c);
    this.dot(this.flyerX + 18, top - 3, "#f3e3cf", 3, 3, c);
    this.dot(this.flyerX + 18, top - 3, "#a9724f", 3, 1, c);
  }
}

function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string) {
  c.fillStyle = colour;
  for (let j = -r; j <= r; j++) {
    const half = Math.floor(Math.sqrt((r + 0.3) ** 2 - j * j));
    c.fillRect(x - half, y + j, half * 2 + 1, 1);
  }
}

function meet(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number) {
  const side = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) =>
    (qx - px) * (ry - py) - (qy - py) * (rx - px);
  return (
    side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) < 0 &&
    side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) < 0
  );
}
