/**
 * Moteur de foudre 2D — indépendant de React.
 * Tourne dans requestAnimationFrame uniquement quand des éclairs sont actifs,
 * se met en pause quand l'onglet est masqué. Budget : ~6 000 points max.
 */
import type { StormMode } from "../data/types";

interface Palette {
  core: string;
  branch: string;
  /** Triplet « r,g,b » du halo. */
  halo: string;
  sparks: string[];
}

export const PALETTES: Record<StormMode, Palette> = {
  base: {
    core: "#1F3792",
    branch: "#3D63E0",
    halo: "91,140,255",
    sparks: ["#3D63E0", "#1F3792", "#D2393A", "#7FA3FF"],
  },
  eau: { core: "#0B5FC4", branch: "#2E8BE6", halo: "79,179,255", sparks: ["#0B5FC4", "#4FB3FF", "#9AD4FF"] },
  elec: { core: "#D2393A", branch: "#FF8A3D", halo: "255,138,61", sparks: ["#D2393A", "#FF8A3D", "#FFC15E"] },
  gc: { core: "#1F3792", branch: "#8D99AE", halo: "170,182,200", sparks: ["#1F3792", "#C8D0D8", "#8D99AE"] },
};

export interface StrikeOptions {
  mode?: StormMode;
  /** Point de départ ; par défaut, au-dessus de l'écran. */
  from?: { x: number; y: number };
  /** 0.5 → 1.5 : épaisseur, étincelles. */
  intensity?: number;
  impact?: boolean;
}

export interface ArcOptions {
  mode?: StormMode;
  life?: number;
  width?: number;
}

interface Bolt {
  paths: Float32Array[];
  age: number;
  life: number;
  width: number;
  palette: Palette;
}
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
}
interface Impact {
  x: number;
  y: number;
  age: number;
  life: number;
  intensity: number;
  palette: Palette;
}

const MAX_POINTS = 6000;
const MAX_SPARKS = 160;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Déplacement du point milieu : zigzag récursif entre A et B. */
function zigzag(ax: number, ay: number, bx: number, by: number, roughness: number, minLen = 7): Float32Array {
  let pts: number[] = [ax, ay, bx, by];
  let disp = Math.hypot(bx - ax, by - ay) * roughness;
  for (let gen = 0; gen < 8; gen++) {
    const segLen = Math.hypot(pts[2] - pts[0], pts[3] - pts[1]);
    if (segLen < minLen) break;
    const next: number[] = [pts[0], pts[1]];
    for (let i = 0; i < pts.length - 2; i += 2) {
      const x1 = pts[i];
      const y1 = pts[i + 1];
      const x2 = pts[i + 2];
      const y2 = pts[i + 3];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const off = (Math.random() - 0.5) * disp;
      next.push((x1 + x2) / 2 + (-(y2 - y1) / len) * off, (y1 + y2) / 2 + ((x2 - x1) / len) * off, x2, y2);
    }
    pts = next;
    disp *= 0.55;
  }
  return Float32Array.from(pts);
}

export class LightningEngine {
  private ctx: CanvasRenderingContext2D;
  private bolts: Bolt[] = [];
  private sparks: Spark[] = [];
  private impacts: Impact[] = [];
  private raf = 0;
  private last = 0;
  private dpr = 1;
  private w = 0;
  private h = 0;
  private running = false;
  mode: StormMode = "base";
  enabled = true;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponible");
    this.ctx = ctx;
    this.resize();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  resize = () => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  setMode(mode: StormMode) {
    this.mode = mode;
  }

  private get canSpawn() {
    return this.enabled && !document.hidden;
  }

  private pointCount() {
    let n = 0;
    for (const b of this.bolts) for (const p of b.paths) n += p.length / 2;
    return n;
  }

  private pushBolt(bolt: Bolt) {
    const add = bolt.paths.reduce((n, p) => n + p.length / 2, 0);
    let total = this.pointCount();
    while (this.bolts.length && total + add > MAX_POINTS) {
      const old = this.bolts.shift();
      if (old) total -= old.paths.reduce((n, p) => n + p.length / 2, 0);
    }
    this.bolts.push(bolt);
  }

  private buildBranches(main: Float32Array, count: number, scale: number): Float32Array[] {
    const out: Float32Array[] = [];
    const n = main.length / 2;
    const dx = main[main.length - 2] - main[0];
    const dy = main[main.length - 1] - main[1];
    const mainLen = Math.hypot(dx, dy);
    const baseAngle = Math.atan2(dy, dx);
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(rand(0.15, 0.75) * n);
      const ox = main[idx * 2];
      const oy = main[idx * 2 + 1];
      const angle = baseAngle + (Math.random() < 0.5 ? -1 : 1) * rand(0.35, 0.85);
      const len = mainLen * rand(0.12, 0.32) * scale;
      out.push(zigzag(ox, oy, ox + Math.cos(angle) * len, oy + Math.sin(angle) * len, 0.3, 6));
    }
    return out;
  }

  /** Éclair qui tombe sur (x, y) avec impact. */
  strike(x: number, y: number, opts: StrikeOptions = {}) {
    if (!this.canSpawn) return;
    const palette = PALETTES[opts.mode ?? this.mode];
    const intensity = opts.intensity ?? 1;
    const from = opts.from ?? { x: x + rand(-160, 160), y: Math.min(-20, y - rand(380, 620)) };
    const main = zigzag(from.x, from.y, x, y, 0.22);
    const branches = this.buildBranches(main, Math.floor(rand(2, 5)), 1);
    this.pushBolt({
      paths: [main, ...branches],
      age: 0,
      life: rand(0.15, 0.5),
      width: 1.8 * intensity,
      palette,
    });
    if (opts.impact !== false) this.impact(x, y, palette, intensity);
    this.start();
  }

  /** Arc électrique entre deux points (sans impact). */
  arc(x1: number, y1: number, x2: number, y2: number, opts: ArcOptions = {}) {
    if (!this.canSpawn) return;
    const palette = PALETTES[opts.mode ?? this.mode];
    const main = zigzag(x1, y1, x2, y2, 0.18, 6);
    const branches = Math.random() < 0.5 ? this.buildBranches(main, 1, 0.8) : [];
    this.pushBolt({
      paths: [main, ...branches],
      age: 0,
      life: opts.life ?? rand(0.12, 0.26),
      width: opts.width ?? 1.2,
      palette,
    });
    this.start();
  }

  private impact(x: number, y: number, palette: Palette, intensity: number) {
    this.impacts.push({ x, y, age: 0, life: 0.55, intensity, palette });
    const count = Math.round(rand(15, 30) * Math.min(intensity, 1.3));
    for (let i = 0; i < count && this.sparks.length < MAX_SPARKS; i++) {
      const a = rand(-Math.PI, 0) + rand(-0.4, 0.4);
      const speed = rand(120, 460) * intensity;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        age: 0,
        life: rand(0.35, 0.9),
        color: palette.sparks[Math.floor(Math.random() * palette.sparks.length)],
      });
    }
  }

  private start() {
    if (this.running || document.hidden) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private onVisibility = () => {
    if (document.hidden) this.stop();
    else if (this.bolts.length || this.sparks.length || this.impacts.length) this.start();
  };

  private tick = (now: number) => {
    // Borné à [0 ; 0,05 s] : le 1er horodatage de requestAnimationFrame peut précéder performance.now().
    const dt = Math.min(Math.max((now - this.last) / 1000, 0), 0.05);
    this.last = now;
    this.update(dt);
    this.draw();
    if (this.bolts.length || this.sparks.length || this.impacts.length) {
      this.raf = requestAnimationFrame(this.tick);
    } else {
      this.running = false;
      this.ctx.clearRect(0, 0, this.w, this.h);
    }
  };

  private update(dt: number) {
    for (const b of this.bolts) b.age += dt;
    this.bolts = this.bolts.filter((b) => b.age < b.life);
    for (const i of this.impacts) i.age += dt;
    this.impacts = this.impacts.filter((i) => i.age < i.life);
    for (const s of this.sparks) {
      s.age += dt;
      s.vy += 900 * dt;
      s.vx *= 0.985;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.sparks = this.sparks.filter((s) => s.age < s.life);
  }

  private strokePath(p: Float32Array) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.stroke();
  }

  private draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Impacts : flash radial + onde circulaire.
    for (const i of this.impacts) {
      const t = i.age / i.life;
      const a = 1 - t;
      const r = 90 * i.intensity;
      const g = ctx.createRadialGradient(i.x, i.y, 0, i.x, i.y, r);
      g.addColorStop(0, `rgba(${i.palette.halo},${0.45 * a})`);
      g.addColorStop(1, `rgba(${i.palette.halo},0)`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(i.x - r, i.y - r, r * 2, r * 2);
      ctx.strokeStyle = `rgba(${i.palette.halo},${0.8 * a})`;
      ctx.lineWidth = 2 * a + 0.5;
      ctx.beginPath();
      ctx.arc(i.x, i.y, 8 + 70 * i.intensity * (1 - (1 - t) ** 3), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Éclairs : halo large translucide + cœur fin lumineux + filament blanc, scintillement aléatoire.
    for (const b of this.bolts) {
      const t = b.age / b.life;
      let a = t < 0.1 ? 1 : 1 - (t - 0.1) / 0.9;
      if (Math.random() < 0.35) a *= rand(0.25, 0.75);
      ctx.globalAlpha = Math.max(a, 0);
      const [main, ...branches] = b.paths;

      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(${b.palette.halo},0.28)`;
      ctx.lineWidth = b.width * 6;
      this.strokePath(main);
      ctx.lineWidth = b.width * 3;
      for (const p of branches) this.strokePath(p);

      ctx.shadowColor = `rgba(${b.palette.halo},0.95)`;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = b.palette.core;
      ctx.lineWidth = b.width;
      this.strokePath(main);
      ctx.strokeStyle = b.palette.branch;
      ctx.lineWidth = b.width * 0.6;
      for (const p of branches) this.strokePath(p);

      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = Math.max(b.width * 0.35, 0.6);
      this.strokePath(main);
    }

    // Étincelles soumises à la gravité.
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.6;
    for (const s of this.sparks) {
      ctx.globalAlpha = 1 - s.age / s.life;
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  destroy() {
    this.stop();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.bolts = [];
    this.sparks = [];
    this.impacts = [];
  }
}
