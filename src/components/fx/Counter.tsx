import { useRef } from "react";
import { gsap, MQ, useGSAP } from "../../lib/gsap";

interface Props {
  value: number;
  prefix?: string;
  suffix?: string;
}

/** Compteur qui roule jusqu'à sa valeur ; la valeur finale est présente dans le HTML pré-rendu. */
export function Counter({ value, prefix = "", suffix = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const obj = { n: 0 };
        el.textContent = "0";
        gsap.to(obj, {
          n: value,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.n));
          },
        });
        return () => {
          el.textContent = String(value);
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [value] },
  );

  return (
    <span className="counter">
      {prefix}
      <span ref={ref}>{value}</span>
      {suffix}
    </span>
  );
}
