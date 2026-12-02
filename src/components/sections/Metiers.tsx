import { useRef } from "react";
import { METIERS, METIERS_LIST_LABEL } from "../../data/services";
import { gsap, MQ, ScrollTrigger, useGSAP } from "../../lib/gsap";
import { useStorm } from "../../lib/storm";
import { METIER_ICONS } from "./ServicesTeaser";
import "./Metiers.css";

/** Les 3 métiers en grand, avec étiquette fixe « MODE … » et foudre colorée selon le métier actif. */
export function Metiers() {
  const root = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const modeTextRef = useRef<HTMLSpanElement>(null);
  const storm = useStorm();

  useGSAP(
    () => {
      const el = root.current;
      const label = labelRef.current;
      if (!el || !label) return;

      const activate = (i: number) => {
        const m = METIERS[i];
        storm.setMode(m.id);
        if (modeTextRef.current) modeTextRef.current.textContent = m.modeLabel;
        label.dataset.mode = m.id;
        el.dataset.active = m.id;
      };

      // Mode actif : actif aussi avec animations réduites (couleurs, étiquette).
      const sections = gsap.utils.toArray<HTMLElement>(".metier", el);
      sections.forEach((sec, i) => {
        ScrollTrigger.create({
          trigger: sec,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            if (!self.isActive) return;
            activate(i);
            // Vague / courant / briques à l'arrivée sur le métier (pas deux fois de suite).
            storm.playMetier(METIERS[i].id, 6000);
            window.setTimeout(
              () => storm.strikeElement(sec.querySelector(".metier__title"), { anchor: "top" }),
              250,
            );
          },
        });
      });

      ScrollTrigger.create({
        trigger: el,
        start: "top 60%",
        end: "bottom 40%",
        onToggle: (self) => {
          label.classList.toggle("is-visible", self.isActive);
          if (!self.isActive) storm.setMode("base");
        },
      });

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        sections.forEach((sec) => {
          const q = gsap.utils.selector(sec);
          gsap
            .timeline({ scrollTrigger: { trigger: sec, start: "top 70%", once: true } })
            .from(q(".metier__icon"), { scale: 0, rotate: -40, duration: 1, ease: "back.out(2)" })
            .from(q(".metier__num"), { xPercent: -30, autoAlpha: 0, duration: 1.2 }, "<")
            .from(q(".metier__title-inner"), { yPercent: 110, duration: 1.2 }, "<0.1")
            .from(q(".metier__desc"), { y: 30, autoAlpha: 0, duration: 1 }, "<0.2")
            .from(q(".metier__list li"), { y: 20, autoAlpha: 0, stagger: 0.05, duration: 0.8 }, "<0.1");
          gsap.to(q(".metier__num"), {
            yPercent: -30,
            ease: "none",
            scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true },
          });
        });
      });

      return () => {
        mm.revert();
        storm.setMode("base");
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="metiers">
      <p ref={labelRef} className="metiers__mode" aria-hidden="true">
        <span className="live-dot" /> MODE <span ref={modeTextRef}>{METIERS[0].modeLabel}</span>
      </p>
      {METIERS.map((m) => {
        const Icon = METIER_ICONS[m.id];
        return (
          <section
            key={m.id}
            id={m.id}
            className={`metier metier--${m.id}`}
            aria-labelledby={`${m.id}-title`}
          >
            <div className="container metier__grid">
              <div className="metier__head">
                <span className="metier__num" aria-hidden="true">
                  {m.num}
                </span>
                <span className="metier__icon">
                  <Icon width={40} height={40} />
                </span>
                <h2 id={`${m.id}-title`} className="metier__title">
                  <span className="metier__title-inner">
                    {m.title}
                    <span className="red-dot">.</span>
                  </span>
                </h2>
                <p className="metier__tagline">{m.tagline}</p>
              </div>
              <div className="metier__body">
                <p className="metier__desc">{m.description}</p>
                <p className="metier__list-label">{METIERS_LIST_LABEL}</p>
                <ul className="metier__list">
                  {m.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
