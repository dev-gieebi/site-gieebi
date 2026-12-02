import { useRef } from "react";
import { Link } from "react-router";
import type { PageIntro } from "../../data/types";
import { UI } from "../../data/site";
import { gsap, MQ, SplitText, useGSAP } from "../../lib/gsap";
import { useStorm } from "../../lib/storm";
import { useTransitionApi } from "../../lib/transition";
import { HudFrame } from "../fx/HudFrame";
import "./PageHero.css";

/** En-tête des pages intérieures : grille, HUD, fil d'Ariane, titre révélé, point rouge frappé par la foudre. */
export function PageHero({ page }: { page: PageIntro }) {
  const root = useRef<HTMLElement>(null);
  const storm = useStorm();
  const transition = useTransitionApi();

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(el);
        const title = q(".phero__title")[0];
        gsap.set(title, { autoAlpha: 0 });
        gsap.set(q(".hud__corner"), { scale: 0, autoAlpha: 0 });
        gsap.set(q(".hud__label, .breadcrumb, .phero .eyebrow, .phero__intro"), { autoAlpha: 0, y: 16 });
        gsap.set(q(".phero__num"), { xPercent: 25, autoAlpha: 0 });

        let split: SplitText | null = null;
        const play = () => {
          split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" });
          const dot = title.querySelector(".red-dot");
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.to(q(".hud__corner"), { scale: 1, autoAlpha: 1, duration: 0.8, stagger: 0.06 })
            .to(q(".hud__label"), { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.6 }, "<0.1")
            .to(q(".phero__num"), { xPercent: 0, autoAlpha: 1, duration: 1.6 }, "<")
            .to(q(".breadcrumb"), { autoAlpha: 1, y: 0, duration: 0.7 }, "<0.1")
            .to(q(".phero .eyebrow"), { autoAlpha: 1, y: 0, duration: 0.7 }, "<0.08")
            .set(title, { autoAlpha: 1 }, "<0.1")
            .from(split.lines, { yPercent: 115, rotate: 2, duration: 1.1, stagger: 0.1 }, "<")
            .from(dot, { y: -220, autoAlpha: 0, ease: "bounce.out", duration: 0.9 }, "-=0.55")
            .add(() => {
              split?.revert();
              split = null;
              storm.strikeElement(title.querySelector(".red-dot"), { intensity: 1.1 });
            })
            .to(q(".phero__intro"), { autoAlpha: 1, y: 0, duration: 0.9 }, "-=0.2");
        };

        // Grand numéro en parallaxe.
        gsap.to(q(".phero__num"), {
          yPercent: 45,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });

        const off = transition.onEnter(play);
        return () => {
          off();
          split?.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [page.title] },
  );

  return (
    <section ref={root} className="phero" aria-labelledby="page-title">
      <div className="grid-bg" aria-hidden="true" />
      <div className="phero__hud" data-pre>
        <HudFrame />
      </div>
      <span className="phero__num" aria-hidden="true" data-pre>
        {page.num}
      </span>
      <div className="container phero__inner">
        <nav aria-label="Fil d'Ariane" className="breadcrumb" data-pre>
          <ol>
            <li>
              <Link to="/">{UI.breadcrumbHome}</Link>
            </li>
            <li aria-current="page">{page.eyebrow}</li>
          </ol>
        </nav>
        <p className="eyebrow" data-pre>
          <span className="eyebrow__dot" aria-hidden="true" />
          {page.num} — {page.eyebrow}
        </p>
        <h1 id="page-title" className="phero__title" data-pre>
          {page.title}
          <span className="red-dot" aria-hidden="true">
            .
          </span>
        </h1>
        <p className="phero__intro" data-pre>
          {page.intro}
        </p>
      </div>
    </section>
  );
}
