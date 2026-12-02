import { useRef } from "react";
import { Link } from "react-router";
import { DECLARATION } from "../../data/site";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import { ArrowRight } from "../ui/Icons";
import "./sections.css";

/** Grand texte dont les mots s'allument au fil du défilement. */
export function Declaration({ withLink = true }: { withLink?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const words = DECLARATION.text.split(" ");
  const keys = new Set(DECLARATION.keywords);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const spans = gsap.utils.toArray<HTMLElement>(".decl__word", el);
        gsap.fromTo(
          spans,
          // Gris de départ ≥ 3:1 sur blanc (WCAG AA, grand texte gras) : lisible avant l'« allumage ».
          { color: "#858FA3" },
          {
            color: (_i: number, t: HTMLElement) => (t.dataset.key ? "#1F3792" : "#0D1638"),
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: ".decl__text", start: "top 78%", end: "bottom 45%", scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section decl" aria-label={DECLARATION.eyebrow}>
      <div className="container">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow__dot" aria-hidden="true" />
          {DECLARATION.eyebrow}
        </p>
        <p className="decl__text">
          {words.map((w, i) => (
            <span
              key={i}
              className={`decl__word${keys.has(w) ? " is-key" : ""}`}
              data-key={keys.has(w) || undefined}
            >
              {w}{" "}
            </span>
          ))}
        </p>
        {withLink && (
          <Link to={DECLARATION.link.to} className="text-link" data-reveal>
            {DECLARATION.link.label} <ArrowRight />
          </Link>
        )}
      </div>
    </section>
  );
}
