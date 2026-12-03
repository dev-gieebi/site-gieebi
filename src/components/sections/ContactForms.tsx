import { useEffect, useRef, useState } from "react";
import { CONTACT } from "../../data/site";
import { gsap, prefersReducedMotion, useGSAP } from "../../lib/gsap";
import { Magnetic } from "../fx/Magnetic";
import { DevisForm } from "./DevisForm";
import { MessageForm } from "./MessageForm";
import "./ContactForm.css";

type Mode = "devis" | "contact";
const S = CONTACT.switcher;

/**
 * Deux formulaires, deux boutons distincts (« Nous contacter » et « Rejoignez-nous ») :
 *  - devis   : apparition « goutte d'eau » (chute, éclaboussure, ondes, ouverture en cercle) ;
 *  - contact : apparition « poutre en or » (poutre dorée suspendue qui se balance puis déroule le formulaire).
 * Ancre /contact#contact-general : ouvre directement le formulaire de contact.
 */
export function ContactForms() {
  const [mode, setMode] = useState<Mode>("devis");
  const root = useRef<HTMLElement>(null);
  const busy = useRef(false);
  const firstRun = useRef(true);

  // Ouverture directe du formulaire de contact via l'ancre.
  useEffect(() => {
    if (window.location.hash === "#contact-general") setMode("contact");
  }, []);

  const show = (next: Mode) => {
    if (busy.current || next === mode) return;
    const el = root.current;
    if (!el || prefersReducedMotion()) {
      setMode(next);
      return;
    }
    busy.current = true;
    const q = gsap.utils.selector(el);
    // Sortie du formulaire courant et du texte d'introduction, puis bascule.
    gsap
      .timeline({ onComplete: () => setMode(next) })
      .to(q(".forms__panel:not([hidden])"), {
        autoAlpha: 0,
        y: 24,
        scale: 0.97,
        duration: 0.3,
        ease: "power2.in",
      })
      .to(
        q(".forms__intro-text > *"),
        { autoAlpha: 0, y: -12, stagger: 0.04, duration: 0.25, ease: "power2.in" },
        0,
      )
      .to(
        q(`.forms__switch--${next} .forms__switch-label`),
        { yPercent: -120, autoAlpha: 0, duration: 0.25, ease: "power2.in" },
        0,
      );
  };

  // Entrée du formulaire affiché (après chaque bascule).
  useGSAP(
    () => {
      if (firstRun.current) {
        firstRun.current = false;
        return;
      }
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const panel = q(`.forms__panel--${mode}`)[0];
      const stage = q(".forms__stage")[0];
      if (!panel || !stage) return;
      const fields = panel.querySelectorAll("[data-field]");
      const done = () => {
        busy.current = false;
      };

      // Texte d'introduction et libellé du bouton.
      gsap.fromTo(
        q(".forms__intro-text > *"),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.6, ease: "expo.out", delay: 0.15 },
      );
      gsap.fromTo(
        q(`.forms__switch--${mode} .forms__switch-label`),
        { yPercent: 120, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "back.out(2)" },
      );

      if (prefersReducedMotion()) {
        gsap.set(panel, { autoAlpha: 1, y: 0, scale: 1 });
        done();
        return;
      }

      if (mode === "devis") {
        // ---- Goutte d'eau ----
        const drop = q(".fx-drop")[0];
        const rings = q(".fx-ring");
        const impactY = Math.min(stage.offsetHeight * 0.3, 220);
        gsap
          .timeline({ onComplete: done })
          .set(panel, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            clipPath: `circle(0% at 50% ${impactY}px)`,
            borderRadius: "48% 52% 45% 55% / 55% 48% 52% 45%",
          })
          .set(rings, { top: impactY })
          .fromTo(
            drop,
            { y: -200, autoAlpha: 1, scaleX: 0.75, scaleY: 1.35 },
            { y: impactY - 30, duration: 0.55, ease: "power2.in" },
          )
          .to(drop, { scaleX: 1.9, scaleY: 0.3, duration: 0.09, ease: "power1.out" })
          .to(drop, { autoAlpha: 0, duration: 0.12 })
          .fromTo(
            rings,
            { scale: 0, autoAlpha: 0.9 },
            { scale: 1, autoAlpha: 0, duration: 1.2, stagger: 0.14, ease: "expo.out" },
            "<-0.05",
          )
          .to(panel, { clipPath: `circle(150% at 50% ${impactY}px)`, duration: 1.1, ease: "expo.out" }, "<")
          .to(panel, { borderRadius: "22px", duration: 1.3, ease: "elastic.out(1, 0.45)" }, "<0.1")
          .from(fields, { y: 26, autoAlpha: 0, stagger: 0.06, duration: 0.7, ease: "expo.out" }, "<0.15")
          .set(panel, { clearProps: "clipPath,borderRadius" });
      } else {
        // ---- Poutre en or ----
        const beam = q(".fx-beam")[0];
        const cable = q(".fx-cable")[0];
        gsap
          .timeline({ onComplete: done })
          .set(panel, { autoAlpha: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 100% 0%)" })
          .set(beam, { autoAlpha: 1, scaleY: 1, transformOrigin: "50% 0%" })
          .fromTo(cable, { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: 0.45, ease: "power2.out" })
          .fromTo(
            beam,
            { xPercent: -115, rotation: -12 },
            { xPercent: 0, rotation: 0, duration: 0.8, ease: "power3.out" },
            0.1,
          )
          // Balancement de la poutre au bout du câble, puis stabilisation.
          .to(beam, { keyframes: { rotation: [5, -3, 1.5, -0.6, 0] }, duration: 0.9, ease: "sine.inOut" })
          .to(cable, { autoAlpha: 0, duration: 0.3 }, "-=0.2")
          // Le formulaire se déroule depuis la poutre.
          .to(panel, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "power3.inOut" }, "-=0.35")
          .from(fields, { y: -18, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: "expo.out" }, "<0.25")
          // La poutre se fond dans le bord doré du formulaire.
          .to(beam, { scaleY: 0.25, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "-=0.2")
          .set(panel, { clearProps: "clipPath" });
      }
    },
    { scope: root, dependencies: [mode] },
  );

  const intro = mode === "devis" ? CONTACT.form : CONTACT.message;

  const arrows = (
    <svg className="forms__switch-arrows" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M4 8h14l-3-3M20 16H6l3 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <section
      ref={root}
      id="devis"
      className="section section--alt forms"
      data-mode={mode}
      aria-labelledby="forms-title"
    >
      <span id="contact-general" className="forms__anchor" aria-hidden="true" />
      <div className="container forms__grid">
        <div className="forms__intro">
          <div className="forms__intro-text" aria-live="polite">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              {intro.eyebrow}
            </p>
            <h2 id="forms-title" className="section-title">
              {intro.title}
              <span className="red-dot" aria-hidden="true">
                .
              </span>
            </h2>
            <p className="section-text">{intro.text}</p>
          </div>

          <div className="forms__switches" role="group" aria-label={S.hint}>
            <Magnetic className="forms__switch-wrap">
              <button
                type="button"
                className="forms__switch forms__switch--devis"
                onClick={() => show("devis")}
                aria-controls="forms-stage"
                aria-pressed={mode === "devis"}
                data-no-strike
              >
                <span className="forms__switch-icon" aria-hidden="true">
                  {/* Goutte (formulaire « Nous contacter ») */}
                  <svg viewBox="0 0 24 24" width="22" height="22">
                    <path
                      d="M12 3s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                </span>
                <span className="forms__switch-text">
                  <span className="forms__switch-label">{S.toDevis}</span>
                </span>
                {arrows}
              </button>
            </Magnetic>

            <Magnetic className="forms__switch-wrap">
              <button
                type="button"
                className="forms__switch forms__switch--contact"
                onClick={() => show("contact")}
                aria-controls="forms-stage"
                aria-pressed={mode === "contact"}
                data-no-strike
              >
                <span className="forms__switch-icon" aria-hidden="true">
                  {/* Poutre (formulaire « Rejoignez-nous ») */}
                  <svg viewBox="0 0 24 24" width="22" height="22">
                    <path
                      d="M3 7h18M3 17h18M12 7v10M6 7v0M18 17v0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="forms__switch-text">
                  <span className="forms__switch-label">{S.toContact}</span>
                </span>
                {arrows}
              </button>
            </Magnetic>
          </div>
        </div>

        <div id="forms-stage" className="forms__stage">
          {/* Accessoires d'animation */}
          <span className="fx-drop" aria-hidden="true">
            <svg viewBox="0 0 40 52" width="40" height="52">
              <defs>
                <linearGradient id="drop-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#9AD4FF" />
                  <stop offset="1" stopColor="#0B5FC4" />
                </linearGradient>
              </defs>
              <path d="M20 2C20 2 4 22 4 33a16 16 0 0 0 32 0C36 22 20 2 20 2z" fill="url(#drop-grad)" />
              <ellipse cx="14" cy="32" rx="3.5" ry="6" fill="#fff" opacity=".55" />
            </svg>
          </span>
          <span className="fx-ring" aria-hidden="true" />
          <span className="fx-ring" aria-hidden="true" />
          <span className="fx-ring" aria-hidden="true" />
          <span className="fx-cable" aria-hidden="true" />
          <span className="fx-beam" aria-hidden="true" />

          <div className="card forms__panel forms__panel--devis" hidden={mode !== "devis"}>
            <DevisForm />
          </div>
          <div className="card forms__panel forms__panel--contact" hidden={mode !== "contact"}>
            <MessageForm />
          </div>
        </div>
      </div>

      {/* Formulaires « modèles » pour Netlify Forms (détection au déploiement, y compris le champ fichier). */}
      <form name="devis" data-netlify="true" netlify-honeypot="bot-field" hidden aria-hidden="true">
        <input type="text" name="name" />
        <input type="tel" name="phone" />
        <input type="text" name="subject" />
        <textarea name="message" />
        <input type="text" name="bot-field" />
      </form>
      <form
        name="contact"
        data-netlify="true"
        netlify-honeypot="bot-field"
        encType="multipart/form-data"
        hidden
        aria-hidden="true"
      >
        <input type="text" name="name" />
        <input type="email" name="email" />
        <input type="tel" name="phone" />
        <input type="text" name="subject" />
        <textarea name="message" />
        <input type="file" name="cv" />
        <input type="text" name="bot-field" />
      </form>
    </section>
  );
}
