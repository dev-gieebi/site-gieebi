import { useRef, type ReactNode } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "../../lib/gsap";

interface Props {
  children: ReactNode;
  /** Secondes pour un tour complet. */
  duration?: number;
  /** Vitesse et inclinaison suivent le défilement de la page. */
  reactive?: boolean;
  /** Ralentit au survol. */
  pauseOnHover?: boolean;
  reverse?: boolean;
  className?: string;
  label?: string;
}

/** Ruban défilant infini (contenu dupliqué, la copie est masquée aux lecteurs d'écran). */
export function Marquee({
  children,
  duration = 30,
  reactive = false,
  pauseOnHover = false,
  reverse = false,
  className = "",
  label,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = track.current;
      const wrap = root.current;
      if (!el || !wrap) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const dir = reverse ? 1 : -1;
        const loop = gsap.fromTo(
          el,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, duration, ease: "none", repeat: -1 },
        );
        // Avance loin dans la boucle infinie pour pouvoir la jouer à l'envers.
        loop.totalTime(duration * 500);
        const cleanups: (() => void)[] = [];

        if (reactive) {
          const skewTo = gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power3" });
          let base = 1;
          const settle = gsap
            .delayedCall(0.25, () => {
              gsap.to(loop, { timeScale: base, duration: 1.2, ease: "power2.out", overwrite: true });
              skewTo(0);
            })
            .pause();
          const st = ScrollTrigger.create({
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              const v = self.getVelocity();
              // Le sens s'inverse quand on remonte la page.
              base = self.direction === 1 ? 1 : -1;
              const boost = 1 + Math.min(Math.abs(v) / 250, 5);
              gsap.to(loop, { timeScale: base * boost, duration: 0.25, overwrite: true });
              skewTo(gsap.utils.clamp(-8, 8, (v / 220) * dir));
              settle.restart(true);
            },
          });
          cleanups.push(() => {
            st.kill();
            settle.kill();
          });
        }

        if (pauseOnHover) {
          const slow = () => gsap.to(loop, { timeScale: 0.15, duration: 0.6 });
          const resume = () => gsap.to(loop, { timeScale: 1, duration: 0.6 });
          wrap.addEventListener("pointerenter", slow);
          wrap.addEventListener("pointerleave", resume);
          wrap.addEventListener("focusin", slow);
          wrap.addEventListener("focusout", resume);
          cleanups.push(() => {
            wrap.removeEventListener("pointerenter", slow);
            wrap.removeEventListener("pointerleave", resume);
            wrap.removeEventListener("focusin", slow);
            wrap.removeEventListener("focusout", resume);
          });
        }
        return () => cleanups.forEach((c) => c());
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [duration, reactive, reverse, pauseOnHover] },
  );

  return (
    <div ref={root} className={`marquee ${className}`} role={label ? "region" : undefined} aria-label={label}>
      <div ref={track} className="marquee__track">
        <div className="marquee__group">{children}</div>
        <div className="marquee__group" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
