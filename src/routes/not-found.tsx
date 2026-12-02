import { useRef } from "react";
import type { Route } from "./+types/not-found";
import { NOT_FOUND } from "../data/site";
import { gsap, MQ, useGSAP } from "../lib/gsap";
import { useStorm } from "../lib/storm";
import { useTransitionApi } from "../lib/transition";
import { HudFrame } from "../components/fx/HudFrame";
import { Button } from "../components/ui/Button";
import "../components/sections/PageHero.css";

export const meta: Route.MetaFunction = () => [
  { title: NOT_FOUND.metaTitle },
  { name: "robots", content: "noindex" },
];

/** Page 404 stylée : la foudre frappe le « 0 » à intervalles réguliers. */
export default function NotFound() {
  const root = useRef<HTMLElement>(null);
  const storm = useStorm();
  const transition = useTransitionApi();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap
          .timeline({ paused: true, defaults: { ease: "expo.out" } })
          .from(q(".nf__digit"), { yPercent: 110, rotationX: -80, stagger: 0.1, duration: 1.1 })
          .add(() => storm.strikeElement(q(".nf__digit")[1], { intensity: 1.5, mode: "elec" }), "-=0.4")
          .from(q(".nf__digit")[1], { rotation: 18, duration: 1.2, ease: "elastic.out(1, 0.3)" }, "<")
          .from(q(".nf__text > *"), { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, "-=0.8");
        const id = window.setInterval(() => storm.strikeElement(q(".nf__digit")[1], { mode: "elec" }), 3200);
        const off = transition.onEnter(() => tl.play());
        return () => {
          off();
          window.clearInterval(id);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="phero nf" aria-labelledby="nf-title">
      <div className="grid-bg" aria-hidden="true" />
      <HudFrame />
      <div className="container nf__inner">
        <p className="nf__code" aria-hidden="true">
          {NOT_FOUND.code.split("").map((d, i) => (
            <span key={i} className="nf__digit">
              {d}
            </span>
          ))}
        </p>
        <div className="nf__text">
          <h1 id="nf-title" className="phero__title">
            {NOT_FOUND.title}
            <span className="red-dot" aria-hidden="true">
              .
            </span>
          </h1>
          <p className="phero__intro">{NOT_FOUND.text}</p>
          <div className="nf__actions">
            <Button to="/" variant="red" icon="right">
              {NOT_FOUND.back}
            </Button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => window.history.back()}
              data-no-strike
            >
              <span className="btn__label">{NOT_FOUND.previous}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
