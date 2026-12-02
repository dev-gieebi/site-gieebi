import { useRef } from "react";
import { REALISATIONS } from "../../data/realisations";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import "./Gallery.css";
import { responsiveImg } from "../../lib/images";

interface Props {
  /** « preview » (accueil) : réalisations mises en avant ; « full » : toutes les autres. */
  variant?: "full" | "preview";
}

/** Galerie : volets qui s'ouvrent du bas (clip-path) + parallaxe des photos. */
export function Gallery({ variant = "full" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const items = REALISATIONS.filter((r) => (variant === "preview" ? r.featured : !r.featured));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>(".gallery__item", root.current).forEach((item, i) => {
          const media = item.querySelector(".gallery__media");
          const img = item.querySelector("img");
          gsap.fromTo(
            media,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.3,
              delay: (i % 3) * 0.08,
              ease: "expo.inOut",
              scrollTrigger: { trigger: item, start: "top 88%", once: true },
            },
          );
          gsap.fromTo(
            img,
            { yPercent: -7, scale: 1.16 },
            {
              yPercent: 7,
              scale: 1.16,
              ease: "none",
              scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`gallery gallery--${variant}`}>
      {items.map((r, i) => (
        <figure
          key={r.src}
          className={`gallery__item${r.wide && variant === "full" ? " is-wide" : ""}${r.tall && variant === "full" ? " is-tall" : ""}`}
        >
          <div className="gallery__media">
            <img
              src={r.src}
              {...responsiveImg(r.src, "(max-width: 760px) 100vw, 50vw")}
              alt={r.alt}
              width={r.width}
              height={r.height}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="gallery__caption">
            <span className="gallery__num">{String(i + 1).padStart(2, "0")}</span>
            {r.category}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
