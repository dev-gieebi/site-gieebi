import { useEffect, useRef } from "react";
import { MetierFxEngine } from "../../lib/metierFx";
import { useStorm } from "../../lib/storm";

/** Canvas plein écran des effets métier (vague, courant, briques). */
export function MetierFxCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const storm = useStorm();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const engine = new MetierFxEngine(canvas);
    engine.enabled = !reduce.matches;
    const onReduce = () => (engine.enabled = !reduce.matches);
    reduce.addEventListener("change", onReduce);
    storm.registerFx(engine);
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(engine.resize, 120);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      reduce.removeEventListener("change", onReduce);
      storm.registerFx(null);
      engine.destroy();
    };
  }, [storm]);

  return <canvas ref={ref} className="metier-fx" aria-hidden="true" />;
}
