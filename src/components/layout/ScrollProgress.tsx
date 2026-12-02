import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";

/** Barre de progression de lecture (dégradé bleu → rouge). */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const setX = gsap.quickSetter(el, "scaleX");
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => setX(self.progress),
      onRefresh: (self) => setX(self.progress),
    });
    return () => st.kill();
  });

  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}
