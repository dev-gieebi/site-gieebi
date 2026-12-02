import { useRef } from "react";
import { DEVIS_LINK } from "../../data/site";
import type { CtaContent } from "../../data/types";
import { gsap, MQ, ScrollTrigger, useGSAP } from "../../lib/gsap";
import { useStorm } from "../../lib/storm";
import { SplitReveal } from "../fx/SplitReveal";
import { Button } from "../ui/Button";
import { Phone } from "../ui/Icons";
import "./sections.css";

/** Appel à l'action de fin de page (contenu propre à chaque page) : un éclair frappe le titre à l'arrivée. */
export function CtaBand({ cta }: { cta: CtaContent }) {
  const root = useRef<HTMLElement>(null);
  const storm = useStorm();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top 55%",
          once: true,
          onEnter: () => {
            window.setTimeout(() => {
              storm.strikeElement(root.current?.querySelector(".cta__title .red-dot") ?? null, {
                intensity: 1.3,
              });
            }, 650);
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const s = cta.secondary;
  return (
    <section ref={root} className="cta" aria-labelledby="cta-title">
      <div className="grid-bg" aria-hidden="true" />
      <span className="cta__corner cta__corner--tl" aria-hidden="true" />
      <span className="cta__corner cta__corner--br" aria-hidden="true" />
      <div className="container cta__inner">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow__dot" aria-hidden="true" />
          {cta.eyebrow}
        </p>
        <SplitReveal as="h2" className="cta__title" id="cta-title" dot>
          {cta.title}
        </SplitReveal>
        <p className="cta__text" data-reveal>
          {cta.text}
        </p>
        <div className="cta__actions" data-reveal>
          <Button to={DEVIS_LINK} variant="red" icon="up-right">
            {cta.primary}
          </Button>
          {"tel" in s ? (
            <Button href={`tel:${s.tel}`} variant="outline" icon={<Phone className="btn__icon" />}>
              {s.label}
            </Button>
          ) : (
            <Button to={s.to} variant="outline" icon="right">
              {s.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
