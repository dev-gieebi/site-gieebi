import { useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { HISTORY, HISTORY_HEAD } from "../../data/history";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import { SplitReveal } from "../fx/SplitReveal";
import { ArrowUpRight, Close } from "../ui/Icons";
import "./History.css";

/**
 * Histoire : section épinglée, les cartes défilent de droite à gauche (toutes tailles d'écran).
 * Chaque carte est cliquable et ouvre le texte complet dans une fenêtre.
 */
export function History() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const lenis = useLenis();
  const current = index === null ? null : HISTORY[index];

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
    lenis?.stop(); // bloque le défilement de la page derrière la fenêtre
  };
  const onClose = () => {
    lenis?.start();
    setIndex(null);
  };

  useGSAP(
    () => {
      const el = root.current;
      const tr = track.current;
      if (!el || !tr) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        el.classList.add("is-pinned");
        const distance = () => Math.max(tr.scrollWidth - window.innerWidth, 0);
        const tween = gsap.to(tr, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        // Points rouges et cartes qui s'allument au passage.
        gsap.utils.toArray<HTMLElement>(".history__step", tr).forEach((step) => {
          gsap.from(step.querySelectorAll(".history__dot, .history__card"), {
            scale: 0.85,
            autoAlpha: 0.15,
            duration: 0.6,
            stagger: 0.08,
            scrollTrigger: {
              trigger: step,
              containerAnimation: tween,
              start: "left 85%",
              toggleActions: "play none none reverse",
            },
          });
        });
        gsap.fromTo(
          ".history__progress",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: true },
          },
        );
        return () => el.classList.remove("is-pinned");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="history" aria-labelledby="history-title">
      <div className="container history__head">
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          {HISTORY_HEAD.eyebrow}
        </p>
        <SplitReveal as="h2" className="section-title" id="history-title" dot>
          {HISTORY_HEAD.title}
        </SplitReveal>
      </div>
      <div className="history__viewport">
        <div ref={track} className="history__track">
          <span className="history__line" aria-hidden="true">
            <span className="history__progress" />
          </span>
          <ol className="history__list">
            {HISTORY.map((h, i) => (
              <li key={h.year} className="history__step">
                <span className="history__dot" aria-hidden="true" />
                <button
                  type="button"
                  className="card history__card"
                  onClick={() => open(i)}
                  aria-haspopup="dialog"
                  data-no-strike
                >
                  <span className="history__year">{h.year}</span>
                  <span className="history__title">{h.title}</span>
                  <span className="history__text">{h.text}</span>
                  <span className="history__more">
                    Lire la suite <ArrowUpRight width={16} height={16} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Lecture complète d'une étape. */}
      <dialog
        ref={dialog}
        className="history__dialog"
        aria-labelledby="history-dialog-title"
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close(); // clic sur le fond
        }}
        data-lenis-prevent
      >
        {current && (
          <article className="history__dialog-body">
            <button
              type="button"
              className="history__dialog-close"
              onClick={() => dialog.current?.close()}
              aria-label="Fermer"
              data-no-strike
            >
              <Close width={22} height={22} />
            </button>
            <p className="history__year">{current.year}</p>
            <h3 id="history-dialog-title" className="history__title">
              {current.title}
            </h3>
            <p className="history__dialog-text">{current.text}</p>
          </article>
        )}
      </dialog>
    </section>
  );
}
