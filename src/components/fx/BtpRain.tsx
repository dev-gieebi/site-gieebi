import { useEffect, useRef } from "react";

/**
 * Fond animé : objets du BTP (briques, casques, clés, marteaux, cônes, tuyaux, gouttes, éclairs)
 * qui tombent lentement derrière le contenu, avec un effet de profondeur lié au défilement.
 */
const ICONS: { d: string; fill?: string }[] = [
  // brique
  { d: "M2 7h20v10H2z M2 12h20 M9 7v5 M15 12v5", fill: "rgba(210,57,58,0.10)" },
  // casque de chantier
  {
    d: "M2 18h20 M4 18v-2a8 8 0 0 1 16 0v2 M10 8.5V6h4v2.5 M8 10.5l1.5 4 M16 10.5l-1.5 4",
    fill: "rgba(210,57,58,0.10)",
  },
  // clé
  {
    d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z",
  },
  // marteau
  { d: "M15 12l-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9 M17.6 15 22 10.6 M12 9l4-4 6 6-4 4z" },
  // cône de chantier
  { d: "M12 3 6.5 19h11z M9.2 11h5.6 M8.2 15h7.6 M4 19h16v2H4z", fill: "rgba(210,57,58,0.10)" },
  // tuyau coudé
  { d: "M4 3h6v8a2 2 0 0 0 2 2h8v6h-8a8 8 0 0 1-8-8z M4 6h6 M17 13v6" },
  // goutte
  { d: "M12 3s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z", fill: "rgba(11,95,196,0.08)" },
  // éclair
  { d: "M13 2 4 14h7l-1 8 9-12h-7z", fill: "rgba(210,57,58,0.10)" },
  // parpaing
  { d: "M3 6h18v12H3z M8 9h3v6H8z M13 9h3v6h-3z" },
  // niveau à bulle
  { d: "M2 9h20v6H2z M10 10.5h4v3h-4z M5 9v6 M19 9v6" },
];

interface Item {
  x: number;
  y: number;
  size: number;
  speed: number;
  rot: number;
  vr: number;
  sway: number;
  phase: number;
  icon: number;
  depth: number;
}

export function BtpRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paths = ICONS.map((i) => new Path2D(i.d));
    let w = 0;
    let h = 0;
    let items: Item[] = [];
    let raf = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;

    const spawn = (anywhere: boolean): Item => {
      const depth = Math.random();
      const size = 18 + depth * 34;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -size - Math.random() * 200,
        size,
        speed: 14 + depth * 46,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.8,
        sway: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        icon: Math.floor(Math.random() * ICONS.length),
        depth,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(30, Math.max(12, w / 55)));
      items = Array.from({ length: count }, () => spawn(true)).sort((a, b) => a.depth - b.depth);
    };

    const draw = (now: number) => {
      // Borné à [0 ; 0,05 s] : le 1er horodatage de requestAnimationFrame peut précéder performance.now().
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      const scrollDelta = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const it of items) {
        it.y += it.speed * dt - scrollDelta * (0.15 + it.depth * 0.35);
        it.rot += it.vr * dt;
        it.phase += dt * 0.8;
        if (it.y > h + it.size * 2) Object.assign(it, spawn(false));
        if (it.y < -it.size * 4) it.y = h + it.size;
        const s = it.size / 24;
        ctx.save();
        ctx.translate(it.x + Math.sin(it.phase) * it.sway, it.y);
        ctx.rotate(it.rot);
        ctx.scale(s, s);
        ctx.translate(-12, -12);
        ctx.globalAlpha = 0.1 + it.depth * 0.14;
        const icon = ICONS[it.icon];
        if (icon.fill) {
          ctx.fillStyle = icon.fill;
          ctx.fill(paths[it.icon]);
        }
        ctx.strokeStyle = "#1F3792";
        ctx.lineWidth = 1.5;
        ctx.stroke(paths[it.icon]);
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches || document.hidden) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      last = performance.now();
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(draw);
    };

    resize();
    start();
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(resize, 150);
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="btp-rain" aria-hidden="true" />;
}
