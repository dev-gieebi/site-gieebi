import { useRef } from "react";
import { DEVIS_LINK, HOME, SITE } from "../../data/site";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import { useStorm } from "../../lib/storm";
import { useTransitionApi } from "../../lib/transition";
import { HudFrame } from "../fx/HudFrame";
import { Button } from "../ui/Button";
import "./HomeHero.css";

const LETTERS = ["G", "I", "E", "E", "B", "I"];
/** Position du faîte du toit dans le logo (fraction de la boîte). */
const ROOF = { x: 0.37, y: 0.07 };

export function HomeHero() {
  const root = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const storm = useStorm();
  const transition = useTransitionApi();

  const roof = () => {
    const r = logoRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width * ROOF.x, y: r.top + r.height * ROOF.y } : null;
  };
  const strikeRoof = (intensity = 1) => {
    const p = roof();
    if (p && p.y > 0) storm.strike(p.x, p.y, { intensity });
  };

  const onLogoClick = () => {
    strikeRoof(1.5);
    window.setTimeout(() => strikeRoof(1), 140);
    window.setTimeout(() => strikeRoof(0.8), 320);
    if (logoRef.current) {
      gsap.fromTo(
        logoRef.current,
        { scale: 0.92 },
        { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.35)" },
      );
    }
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(el);
        const dots = q(".hero__dot");
        const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });

        tl.from(q(".hero__logo-btn"), { y: -160, autoAlpha: 0, duration: 0.9, ease: "back.out(1.6)" })
          .add(() => strikeRoof(1.3), "-=0.4")
          .from(q(".hud__corner"), { scale: 0, autoAlpha: 0, duration: 0.7, stagger: 0.05 }, "<")
          .from(q(".hud__label"), { autoAlpha: 0, y: 8, stagger: 0.05, duration: 0.5 }, "<0.15")
          .from(
            q(".hero__letter"),
            { yPercent: 120, rotationX: -95, transformOrigin: "50% 100%", stagger: 0.05, duration: 0.85 },
            "-=0.55",
          )
          .from(dots, { y: -320, autoAlpha: 0, ease: "bounce.out", duration: 0.85, stagger: 0.07 }, "-=0.6")
          .add(() => {
            storm.strikeElement(dots[dots.length - 1], { intensity: 1.2 });
            gsap.fromTo(q(".hero__name"), { x: -7 }, { x: 0, duration: 0.7, ease: "elastic.out(1.2, 0.2)" });
          }, "-=0.15")
          .fromTo(
            q(".hero__country"),
            { letterSpacing: "1.6em", autoAlpha: 0 },
            { letterSpacing: "0.62em", autoAlpha: 1, duration: 1.4 },
            "<",
          )
          .from(q("[data-hero-cascade]"), { y: 34, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, "-=1.25")
          .from(q(".hero__hint, .hero__scroll"), { autoAlpha: 0, duration: 0.8 }, "-=0.6");

        // Foudre périodique sur le toit tant que le hero est visible.
        let visible = true;
        let timer = 0;
        const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
          threshold: 0.25,
        });
        io.observe(el);
        const schedule = () => {
          timer = window.setTimeout(
            () => {
              if (visible && !document.hidden) strikeRoof(gsap.utils.random(0.8, 1.2));
              schedule();
            },
            gsap.utils.random(2000, 5000),
          );
        };
        tl.eventCallback("onComplete", schedule);

        // Arcs du logo vers le curseur quand la souris s'approche.
        let lastArc = 0;
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" || !logoRef.current) return;
          const r = logoRef.current.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const now = performance.now();
          if (d < 230 && d > r.width * 0.45 && now - lastArc > 110) {
            lastArc = now;
            const p = roof();
            if (p) storm.arc(p.x, p.y, e.clientX, e.clientY, { width: 1.1 });
          }
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        // Parallaxe douce du contenu à la sortie.
        gsap.to(q(".hero__inner"), {
          yPercent: 18,
          autoAlpha: 0.2,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });

        const off = transition.onEnter(() => tl.play());
        return () => {
          off();
          io.disconnect();
          window.clearTimeout(timer);
          window.removeEventListener("pointermove", onMove);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero" aria-labelledby="hero-title">
      <div className="grid-bg" aria-hidden="true" />
      <div className="hero__hud" data-pre>
        <HudFrame />
      </div>

      <div className="hero__inner">
        <button
          type="button"
          className="hero__logo-btn"
          onClick={onLogoClick}
          aria-label="Logo GIEEBI : déclencher la foudre"
          data-no-strike
          data-pre
        >
          <img
            ref={logoRef}
            className="hero__logo"
            src={SITE.logo}
            alt=""
            width={107}
            height={104}
            fetchPriority="high"
          />
        </button>
        <p className="hero__hint" data-pre aria-hidden="true">
          {HOME.logoHint}
        </p>

        <h1 id="hero-title" className="hero__title">
          <span className="sr-only">GIEEBI GABON</span>
          <span className="hero__name" aria-hidden="true">
            {LETTERS.map((l, i) => (
              <span key={i} className="hero__pair">
                <span className="hero__letter" data-pre>
                  {l}
                </span>
                {i < LETTERS.length - 1 && (
                  <span className="hero__dot" data-pre>
                    .
                  </span>
                )}
              </span>
            ))}
          </span>
          <span className="hero__country" aria-hidden="true" data-pre>
            GABON
          </span>
        </h1>

        <p className="hero__pill" data-hero-cascade data-pre>
          <span className="live-dot" aria-hidden="true" />
          {HOME.pill.join(" / ")}
        </p>
        <p className="hero__tagline" data-hero-cascade data-pre>
          {SITE.tagline}
        </p>
        <div className="hero__actions" data-hero-cascade data-pre>
          <Button to={DEVIS_LINK} variant="red">
            {HOME.ctaPrimary}
          </Button>
          <Button to="/realisations" variant="outline" icon="up-right">
            {HOME.ctaSecondary}
          </Button>
        </div>
      </div>

      <div className="hero__scroll" aria-hidden="true" data-pre>
        <span>{HOME.scroll}</span>
        <span className="hero__scroll-line" />
      </div>
    </section>
  );
}
