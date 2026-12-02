import { useRef } from "react";
import { gsap, MQ, useGSAP } from "../../lib/gsap";

/** Halo bleuté qui suit le curseur (souris uniquement). */
export function CursorHalo() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(`${MQ.motion} and (hover: hover) and (pointer: fine)`, () => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        gsap.to(el, { autoAlpha: 1, duration: 0.4, overwrite: "auto" });
        xTo(e.clientX);
        yTo(e.clientY);
      };
      const onLeave = () => gsap.to(el, { autoAlpha: 0, duration: 0.4 });
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    });
    return () => mm.revert();
  });

  return <div ref={ref} className="cursor-halo" aria-hidden="true" />;
}
