import { useRef } from "react";
import { AGENCES, mapsHref, telHref } from "../../data/agences";
import { GABON_OUTLINE, GABON_PROVINCES, GABON_VIEWBOX } from "../../data/gabon-shape";
import { MAP_SECTION } from "../../data/site";
import type { Agence } from "../../data/types";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import { Pin } from "../ui/Icons";
import { SectionHead } from "../ui/SectionHead";
import "./GabonMap3D.css";

/* Scène 16:9 en unités 1600 × 900 ; la carte occupe une boîte centrée. */
const STAGE = { w: 1600, h: 900 };
const MAPBOX = { x: 400, y: 20, w: 800, h: 860 };
const SVGNS = "http://www.w3.org/2000/svg";

/** Pastilles autour de la carte : position et largeur. */
const SLOTS: Record<Agence["slot"], { x: number; y: number; w: number }> = {
  top: { x: 380, y: 30, w: 320 },
  left: { x: 10, y: 190, w: 390 },
  "bottom-left": { x: 40, y: 610, w: 350 },
  right: { x: 1180, y: 630, w: 360 },
};

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

/** Carte du Gabon en relief, vivante au survol (ondulation liquide, ondes en gouttes d'eau), avec les 4 agences. */
export function GabonMap3D() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const scene = q(".map3d__scene")[0];
        const tl = gsap.timeline({
          defaults: { ease: "expo.out" },
          scrollTrigger: { trigger: el, start: "top 72%", once: true },
        });
        tl.fromTo(
          scene,
          { rotationX: 58, y: 140, autoAlpha: 0 },
          { rotationX: 6, y: 0, autoAlpha: 1, duration: 1.6 },
        )
          .fromTo(
            q(".map3d__outline"),
            { strokeDashoffset: 1, opacity: 1 },
            { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" },
            "-=1.1",
          )
          .to(q(".map3d__outline"), { opacity: 0, duration: 0.8 }, ">-0.1");
        tl.from(
          q(".map3d__pill"),
          { scale: 0.6, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: "back.out(1.8)" },
          "-=0.6",
        ).from(q(".map3d__info"), { autoAlpha: 0, y: 8, duration: 0.6, stagger: 0.08 }, "-=0.4");

        // Reflet lumineux toutes les ~6 s + flottement et respiration.
        gsap.fromTo(
          q(".map3d__sheen"),
          { x: -420 },
          { x: 820, duration: 1.8, ease: "power2.inOut", repeat: -1, repeatDelay: 4.4, delay: 3 },
        );
        gsap.to(q(".map3d__float"), { y: -10, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });

      // Carte vivante : ondulation liquide + ondes en gouttes d'eau + gonflement élastique.
      mm.add(`${MQ.motion} and (hover: hover)`, () => {
        const box = q(".map3d__mapbox")[0];
        const svg = q(".map3d__svg")[0] as unknown as SVGSVGElement;
        const body = q(".map3d__body")[0];
        const ripples = q(".map3d__ripples")[0];
        const disp = q("feDisplacementMap")[0];
        const turb = q("feTurbulence")[0];
        if (!box || !svg || !body || !ripples || !disp || !turb) return;
        let t = 0;
        const wobble = () => {
          t += gsap.ticker.deltaRatio() * 0.03;
          turb.setAttribute(
            "baseFrequency",
            `${(0.011 + Math.sin(t) * 0.003).toFixed(4)} ${(0.017 + Math.cos(t * 1.3) * 0.004).toFixed(4)}`,
          );
        };
        let lastRipple = 0;
        const ripple = (clientX: number, clientY: number, big = false) => {
          const ctm = svg.getScreenCTM();
          if (!ctm) return;
          const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
          const make = (fill: boolean, delay: number) => {
            const c = document.createElementNS(SVGNS, "circle");
            c.setAttribute("cx", String(p.x));
            c.setAttribute("cy", String(p.y));
            c.setAttribute("r", "2");
            c.setAttribute("fill", fill ? "rgba(79,179,255,0.3)" : "none");
            c.setAttribute("stroke", fill ? "rgba(11,95,196,0.55)" : "rgba(31,55,146,0.7)");
            ripples.appendChild(c);
            gsap.fromTo(
              c,
              { attr: { r: 2, "stroke-width": big ? 6 : 4 }, opacity: 1 },
              {
                attr: { r: big ? 190 : 110, "stroke-width": 0.6 },
                opacity: 0,
                duration: big ? 1.8 : 1.4,
                delay,
                ease: "power2.out",
                onComplete: () => c.remove(),
              },
            );
          };
          make(true, 0);
          make(false, 0.12);
          if (big) make(false, 0.3);
        };
        const onEnter = () => {
          body.setAttribute("filter", "url(#gabon-liquid)");
          gsap.ticker.add(wobble);
          gsap.to(disp, { attr: { scale: 10 }, duration: 0.8, ease: "power2.out", overwrite: true });
          gsap.to(box, { scale: 1.035, duration: 1.4, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
        };
        const onMove = (e: PointerEvent) => {
          const now = performance.now();
          if (now - lastRipple < 140) return;
          lastRipple = now;
          ripple(e.clientX, e.clientY);
        };
        const onDown = (e: PointerEvent) => ripple(e.clientX, e.clientY, true);
        const onLeave = () => {
          gsap.to(disp, {
            attr: { scale: 0 },
            duration: 0.7,
            ease: "power2.inOut",
            overwrite: true,
            onComplete: () => {
              body.removeAttribute("filter");
              gsap.ticker.remove(wobble);
            },
          });
          gsap.to(box, { scale: 1, duration: 1.4, ease: "elastic.out(1, 0.3)", overwrite: "auto" });
        };
        svg.addEventListener("pointerenter", onEnter);
        svg.addEventListener("pointermove", onMove);
        svg.addEventListener("pointerdown", onDown);
        svg.addEventListener("pointerleave", onLeave);
        return () => {
          gsap.ticker.remove(wobble);
          svg.removeEventListener("pointerenter", onEnter);
          svg.removeEventListener("pointermove", onMove);
          svg.removeEventListener("pointerdown", onDown);
          svg.removeEventListener("pointerleave", onLeave);
        };
      });

      // Inclinaison qui suit la souris (ordinateur uniquement).
      mm.add(MQ.tilt, () => {
        const scene = q(".map3d__scene")[0];
        const rx = gsap.quickTo(scene, "rotationX", { duration: 0.9, ease: "power3" });
        const ry = gsap.quickTo(scene, "rotationY", { duration: 0.9, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 14);
          rx(6 - ((e.clientY - r.top) / r.height - 0.5) * 14);
        };
        const onLeave = () => {
          rx(6);
          ry(0);
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="section map3d-section" aria-labelledby="map-title">
      <div className="container">
        <SectionHead
          eyebrow={MAP_SECTION.eyebrow}
          title={MAP_SECTION.title}
          text={MAP_SECTION.text}
          id="map-title"
        />
      </div>
      <div ref={root} className="map3d container">
        <div className="map3d__stage">
          <div className="map3d__float">
            <div className="map3d__scene">
              <div
                className="map3d__mapbox"
                style={{
                  left: pct(MAPBOX.x, STAGE.w),
                  top: pct(MAPBOX.y, STAGE.h),
                  width: pct(MAPBOX.w, STAGE.w),
                  height: pct(MAPBOX.h, STAGE.h),
                }}
              >
                <svg
                  className="map3d__svg"
                  viewBox={`0 0 ${GABON_VIEWBOX.w} ${GABON_VIEWBOX.h}`}
                  role="img"
                  aria-label="Carte du Gabon et de ses provinces, avec les agences de Libreville, Oyem, Port-Gentil et Moanda"
                  data-no-strike
                >
                  <defs>
                    <linearGradient id="gabon-top" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#F7F7F8" />
                      <stop offset="0.55" stopColor="#ECEDEF" />
                      <stop offset="1" stopColor="#E1E3E7" />
                    </linearGradient>
                    <linearGradient id="gabon-sheen" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#fff" stopOpacity="0" />
                      <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
                      <stop offset="1" stopColor="#fff" stopOpacity="0" />
                    </linearGradient>
                    <filter id="gabon-liquid" x="-8%" y="-8%" width="116%" height="116%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.011 0.017"
                        numOctaves={2}
                        seed={4}
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale={0}
                        xChannelSelector="R"
                        yChannelSelector="G"
                      />
                    </filter>
                    <clipPath id="gabon-clip">
                      <path d={GABON_OUTLINE} />
                    </clipPath>
                    <path id="gabon-outline" d={GABON_OUTLINE} />
                  </defs>

                  <g className="map3d__body">
                    {/* Tranche : copies décalées vers le bas, de plus en plus sombres. */}
                    {Array.from({ length: 12 }, (_, i) => 12 - i).map((d) => (
                      <use
                        key={d}
                        href="#gabon-outline"
                        x={d * 0.45}
                        y={d * 1.45}
                        fill={d > 8 ? "#A9ACB2" : d > 4 ? "#BDC0C5" : "#CFD1D5"}
                      />
                    ))}
                    <use href="#gabon-outline" fill="url(#gabon-top)" />
                    <g
                      className="map3d__provinces"
                      fill="none"
                      stroke="#A3A7AE"
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    >
                      {GABON_PROVINCES.map((p) => (
                        <path key={p.name} d={p.d}>
                          <title>{p.name}</title>
                        </path>
                      ))}
                    </g>
                    <g clipPath="url(#gabon-clip)">
                      <g className="map3d__ripples" />
                      <rect
                        className="map3d__sheen"
                        x="-200"
                        y="-40"
                        width="190"
                        height="740"
                        fill="url(#gabon-sheen)"
                        transform="skewX(-18)"
                      />
                    </g>
                  </g>
                  <path
                    className="map3d__outline"
                    d={GABON_OUTLINE}
                    pathLength={1}
                    fill="none"
                    stroke="#1F3792"
                    strokeWidth="2.5"
                    strokeDasharray="1"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <ul className="map3d__cards">
                {AGENCES.map((a) => {
                  const s = SLOTS[a.slot];
                  return (
                    <li
                      key={a.id}
                      className={`map3d__card map3d__card--${a.slot}`}
                      data-id={a.id}
                      style={{ left: pct(s.x, STAGE.w), top: pct(s.y, STAGE.h), width: pct(s.w, STAGE.w) }}
                    >
                      <div className="map3d__pill">
                        <h3 className="map3d__name">
                          <span
                            className="map3d__swatch"
                            style={{ background: a.color }}
                            aria-hidden="true"
                          />
                          {a.name}
                        </h3>
                        <p className="map3d__addr">
                          <a
                            href={mapsHref(a)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Ouvrir dans Google Maps"
                            aria-label={`${a.address} — ouvrir ${a.short} dans Google Maps`}
                          >
                            <Pin width={15} height={15} /> {a.address}
                          </a>
                        </p>
                      </div>
                      <div className="map3d__info">
                        <a href={`mailto:${a.email}`}>{a.email}</a>
                        <p>
                          {a.phones.map((ph, i) => (
                            <span key={ph}>
                              <a href={telHref(ph)}>{ph}</a>
                              {i < a.phones.length - 1 ? " / " : ""}
                            </span>
                          ))}
                        </p>
                        <p className="map3d__coords">
                          <a href={mapsHref(a)} target="_blank" rel="noopener noreferrer">
                            Itinéraire ↗
                          </a>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
