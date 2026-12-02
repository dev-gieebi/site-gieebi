import { useEffect, useRef } from "react";
import { LightningEngine } from "../../lib/lightning";
import { useStorm } from "../../lib/storm";
import "./fx.css";

const FORM_FIELDS = "input, textarea, select, option, label, [data-no-strike]";

/**
 * Canvas plein écran unique (monté une fois dans le layout) + déclencheurs globaux :
 * clic n'importe où, geste rapide de la souris, défilement très rapide.
 */
export function LightningCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const storm = useStorm();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const engine = new LightningEngine(canvas);
    engine.enabled = !reduce.matches;
    storm.register(engine);

    const onReduce = () => (engine.enabled = !reduce.matches);
    reduce.addEventListener("change", onReduce);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(engine.resize, 120);
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || !(e.target instanceof Element)) return;
      if (e.target.closest(FORM_FIELDS)) return;
      engine.strike(e.clientX, e.clientY);
    };

    // Traînée électrique sur geste rapide.
    let px = 0;
    let py = 0;
    let pt = 0;
    let lastTrail = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      const dt = now - pt;
      if (pt && dt > 0 && dt < 80) {
        const dist = Math.hypot(e.clientX - px, e.clientY - py);
        if (dist / dt > 3.2 && now - lastTrail > 45 && dist > 30) {
          engine.arc(px, py, e.clientX, e.clientY, { life: 0.14, width: 1 });
          lastTrail = now;
        }
      }
      px = e.clientX;
      py = e.clientY;
      pt = now;
    };

    // Éclairs aléatoires sur défilement très rapide.
    let lastY = window.scrollY;
    let lastT = performance.now();
    let lastScrollBolt = 0;
    const onScroll = () => {
      const now = performance.now();
      const v = Math.abs(window.scrollY - lastY) / Math.max(now - lastT, 1);
      lastY = window.scrollY;
      lastT = now;
      if (v > 5 && now - lastScrollBolt > 260) {
        lastScrollBolt = now;
        const x = Math.random() * window.innerWidth;
        engine.strike(x, window.innerHeight * (0.25 + Math.random() * 0.45), {
          from: { x: x + (Math.random() - 0.5) * 200, y: -20 },
          intensity: 0.8,
        });
      }
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      reduce.removeEventListener("change", onReduce);
      storm.register(null);
      engine.destroy();
    };
  }, [storm]);

  return <canvas ref={canvasRef} className="storm-canvas" aria-hidden="true" />;
}
