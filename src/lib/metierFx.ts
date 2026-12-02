/**
 * Effets plein écran associés aux métiers (indépendants de React) :
 *  - eau  : des vagues qui déferlent de gauche à droite, écume et bulles ;
 *  - elec : des lignes de courant parcourues par des impulsions lumineuses ;
 *  - gc   : des briques qui tombent, montent un mur, puis s'écroulent.
 */
import type { MetierId } from "../data/types";

interface Effect {
  id: MetierId;
  t: number;
  duration: number;
  data: unknown;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vx: number;
}
interface CurrentLine {
  y: number;
  amp: number;
  delay: number;
  pts: number[];
}
interface Brick {
  x: number;
  y: number;
  tx: number;
  ty: number;
  delay: number;
  color: string;
  vy: number;
  rot: number;
  vr: number;
}

const ELEC_DURATION = 2.1;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

export class MetierFxEngine {
  private ctx: CanvasRenderingContext2D;
  private effects: Effect[] = [];
  private raf = 0;
  private last = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private lastPlayed: { id: MetierId | null; at: number } = { id: null, at: 0 };
  enabled = true;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponible");
    this.ctx = ctx;
    this.resize();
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

  /**
   * Joue l'effet d'un métier. Le même effet n'est pas rejoué dans les `cooldown` ms
   * (ex. clic sur une carte puis arrivée sur la section du même métier).
   */
  play(id: MetierId, cooldown = 1200) {
    if (!this.enabled || document.hidden) return;
    const now = performance.now();
    if (this.lastPlayed.id === id && now - this.lastPlayed.at < cooldown) return;
    this.lastPlayed = { id, at: now };
    this.effects = this.effects.filter((e) => e.id !== id);
    this.effects.push({
      id,
      t: 0,
      duration: id === "gc" ? 2.3 : id === "eau" ? 2 : ELEC_DURATION,
      data: this.setup(id),
    });
    if (!this.raf) {
      this.last = now;
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  private setup(id: MetierId): unknown {
    const { w, h } = this;
    if (id === "eau") {
      const bubbles: Bubble[] = Array.from({ length: 40 }, () => ({
        x: rand(-w * 0.6, w * 0.8),
        y: rand(0, h),
        r: rand(2, 7),
        vx: rand(160, 420),
      }));
      return bubbles;
    }
    if (id === "elec") {
      const count = w < 760 ? 5 : 7;
      const lines: CurrentLine[] = Array.from({ length: count }, (_, i) => ({
        y: h * (0.12 + (0.76 * (i + rand(0.2, 0.8))) / count),
        amp: rand(4, 10),
        delay: rand(0, 0.28),
        pts: [],
      }));
      return lines;
    }
    // Briques : un mur en bas de l'écran.
    const bw = w < 760 ? 46 : 64;
    const bh = bw * 0.42;
    const rows = w < 760 ? 5 : 6;
    const palette = ["#1F3792", "#2A47B0", "#C8D0D8", "#E6EAF0", "#D2393A"];
    const bricks: Brick[] = [];
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 ? -bw / 2 : 0;
      for (let x = offset; x < w; x += bw + 4) {
        const color = Math.random() < 0.08 ? palette[4] : palette[Math.floor(rand(0, 4))];
        bricks.push({
          x,
          y: -bh - rand(0, h * 0.4),
          tx: x,
          ty: h - (r + 1) * (bh + 4),
          delay: r * 0.12 + rand(0, 0.35),
          color,
          vy: 0,
          rot: 0,
          vr: rand(-4, 4),
        });
      }
    }
    return { bricks, bw, bh };
  }

  private tick = (now: number) => {
    // Borné à [0 ; 0,05 s] : le 1er horodatage de requestAnimationFrame peut précéder performance.now().
    const dt = Math.min(Math.max((now - this.last) / 1000, 0), 0.05);
    this.last = now;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (const e of this.effects) {
      e.t += dt;
      const p = clamp01(e.t / e.duration);
      if (e.id === "eau") this.drawWave(p, dt, e.data as Bubble[]);
      else if (e.id === "elec") this.drawCurrent(e.t, p, e.data as CurrentLine[]);
      else this.drawBricks(e.t, dt, e.data as { bricks: Brick[]; bw: number; bh: number });
    }
    this.effects = this.effects.filter((e) => e.t < e.duration);
    if (this.effects.length) this.raf = requestAnimationFrame(this.tick);
    else {
      this.raf = 0;
      ctx.clearRect(0, 0, this.w, this.h);
    }
  };

  /* ---------- Eau : vagues qui déferlent de gauche à droite ---------- */
  private drawWave(p: number, dt: number, bubbles: Bubble[]) {
    const { ctx, w, h } = this;
    const e = easeInOut(p);
    const band = Math.max(w * 0.75, 420); // épaisseur de la masse d'eau
    const start = -w * 0.15; // le front part juste hors écran à gauche…
    const travel = w * 1.3 + band; // …et la queue ressort à droite
    const frontAt = (k: number) => start + travel * k;
    // Plusieurs vagues successives : celles du fond arrivent légèrement en retard.
    const layers = [
      { lag: 0.12, color: "rgba(31,55,146,0.30)", amp: 34, k: 0.009, sp: 5 },
      { lag: 0.06, color: "rgba(11,95,196,0.30)", amp: 42, k: 0.012, sp: -4 },
      { lag: 0, color: "rgba(79,179,255,0.32)", amp: 28, k: 0.016, sp: 6 },
    ];
    const t = p * 6;
    // Bord d'une vague : une ligne verticale ondulée (les crêtes défilent le long de l'écran).
    const edge = (x0: number, y: number, amp: number, k: number, sp: number) =>
      x0 + Math.sin(y * k + t * sp) * amp + Math.sin(y * k * 2.3 - t) * amp * 0.35;

    for (const L of layers) {
      const front = frontAt(clamp01(e - L.lag * (1 - e)));
      const back = front - band;
      ctx.beginPath();
      for (let y = -20; y <= h + 20; y += 20) {
        const x = edge(front, y, L.amp, L.k, L.sp);
        if (y === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let y = h + 20; y >= -20; y -= 20) {
        ctx.lineTo(back + Math.sin(y * L.k * 0.7 - t * L.sp) * L.amp * 0.8, y);
      }
      ctx.closePath();
      ctx.fillStyle = L.color;
      ctx.fill();
    }

    // Écume sur la crête de la vague de tête.
    const front = frontAt(e);
    ctx.beginPath();
    for (let y = -20; y <= h + 20; y += 20) {
      const x = edge(front, y, 28, 0.016, 6);
      if (y === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Bulles emportées par le courant (vers la droite).
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.5;
    for (const b of bubbles) {
      b.x += b.vx * dt;
      if (b.x < front && b.x > front - band) {
        ctx.beginPath();
        ctx.arc(b.x, b.y + Math.sin(b.x * 0.05) * 6, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  /* ---------- Énergie : courant qui passe ---------- */
  private drawCurrent(time: number, p: number, lines: CurrentLine[]) {
    const { ctx, w } = this;
    // Flash initial.
    if (p < 0.12) {
      ctx.fillStyle = `rgba(255,138,61,${0.1 * (1 - p / 0.12)})`;
      ctx.fillRect(0, 0, w, this.h);
    }
    const fade = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const L of lines) {
      // Ligne en zigzag qui scintille.
      L.pts = [];
      for (let x = -20; x <= w + 40; x += 36) L.pts.push(x, L.y + (Math.random() - 0.5) * L.amp);
      const draw = (from: number, to: number) => {
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < L.pts.length; i += 2) {
          const x = L.pts[i];
          if (x < from - 36 || x > to + 36) continue;
          if (!started) {
            ctx.moveTo(x, L.pts[i + 1]);
            started = true;
          } else ctx.lineTo(x, L.pts[i + 1]);
        }
        ctx.stroke();
      };
      ctx.globalAlpha = fade;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,138,61,0.5)";
      ctx.lineWidth = 1.8;
      draw(-40, w + 40);

      // Impulsion : tête lumineuse + longue traînée, à vitesse régulière.
      const lp = clamp01((time / (ELEC_DURATION * 0.85) - L.delay) / (1 - L.delay));
      const head = -w * 0.1 + w * 1.5 * lp;
      const tail = head - w * 0.45;
      ctx.shadowColor = "rgba(255,138,61,1)";
      ctx.shadowBlur = 22;
      ctx.strokeStyle = "rgba(210,57,58,0.55)";
      ctx.lineWidth = 9;
      draw(head - w * 0.2, head);
      ctx.strokeStyle = "#D2393A";
      ctx.lineWidth = 4.5;
      draw(tail, head);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = 1.6;
      draw(head - w * 0.12, head);
      // Arcs qui jaillissent de la tête de l'impulsion.
      ctx.strokeStyle = "rgba(255,138,61,0.9)";
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) {
        const a = rand(-Math.PI, Math.PI);
        let x = head;
        let y = L.y;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 4; s++) {
          x += Math.cos(a) * 10 + rand(-6, 6);
          y += Math.sin(a) * 10 + rand(-6, 6);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Étincelle en tête.
      const g = ctx.createRadialGradient(head, L.y, 0, head, L.y, 46);
      g.addColorStop(0, "rgba(255,236,200,1)");
      g.addColorStop(0.35, "rgba(255,138,61,0.6)");
      g.addColorStop(1, "rgba(255,138,61,0)");
      ctx.fillStyle = g;
      ctx.fillRect(head - 46, L.y - 46, 92, 92);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Bâtir : briques qui tombent ---------- */
  private drawBricks(time: number, dt: number, d: { bricks: Brick[]; bw: number; bh: number }) {
    const { ctx, h } = this;
    const collapse = time > 1.55;
    for (const b of d.bricks) {
      if (time < b.delay) continue;
      if (!collapse) {
        // Chute avec gravité puis petit rebond sur la position cible.
        b.vy += 2600 * dt;
        b.y += b.vy * dt;
        if (b.y >= b.ty) {
          b.y = b.ty;
          b.vy = b.vy > 300 ? -b.vy * 0.22 : 0;
        }
      } else {
        // Le mur s'écroule vers le bas.
        b.vy += 2200 * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
      }
      if (b.y > h + 60) continue;
      ctx.save();
      ctx.translate(b.x + d.bw / 2, b.y + d.bh / 2);
      ctx.rotate(b.rot);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = b.color;
      ctx.fillRect(-d.bw / 2, -d.bh / 2, d.bw, d.bh);
      ctx.strokeStyle = "rgba(13,22,56,0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(-d.bw / 2 + 0.5, -d.bh / 2 + 0.5, d.bw - 1, d.bh - 1);
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(-d.bw / 2, -d.bh / 2, d.bw, 3);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.effects = [];
  }
}
