import { useRef, type ReactNode } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "../../lib/gsap";

/**
 * Enveloppe commune à chaque route : fondu glissé des éléments [data-reveal],
 * cascade des [data-stagger] et rafraîchissement de ScrollTrigger quand les images arrivent.
 */
export function Page({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
        gsap.set(reveals, { autoAlpha: 0, y: 36 });
        ScrollTrigger.batch(reveals, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              stagger: 0.08,
              duration: 1,
              ease: "expo.out",
              overwrite: true,
            }),
        });

        gsap.utils.toArray<HTMLElement>("[data-stagger]", root).forEach((group) => {
          const items = group.children;
          gsap.from(items, {
            autoAlpha: 0,
            y: 50,
            scale: 0.97,
            stagger: 0.09,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          });
        });
      });

      // Recalcul des positions quand les images se chargent (debounce).
      let t = 0;
      const refresh = () => {
        window.clearTimeout(t);
        t = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      };
      const imgs = Array.from(root.querySelectorAll("img")).filter((img) => !img.complete);
      imgs.forEach((img) => img.addEventListener("load", refresh, { once: true }));
      return () => {
        window.clearTimeout(t);
        imgs.forEach((img) => img.removeEventListener("load", refresh));
        mm.revert();
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={`page ${className}`}>
      {children}
    </div>
  );
}
