import { useRef } from "react";
import { Link } from "react-router";
import { HOME } from "../../data/site";
import { METIER_LINK_LABEL, METIERS } from "../../data/services";
import type { MetierId } from "../../data/types";
import { useStorm } from "../../lib/storm";
import { TiltCard } from "../fx/TiltCard";
import { ArrowUpRight, Bolt, Building, Drop } from "../ui/Icons";
import { SectionHead } from "../ui/SectionHead";
import "./sections.css";

export const METIER_ICONS: Record<MetierId, typeof Drop> = { eau: Drop, elec: Bolt, gc: Building };

/** Aperçu des 3 métiers : cartes cliquables, éclair de la couleur du métier au survol. */
export function ServicesTeaser() {
  const storm = useStorm();
  const last = useRef<Record<string, number>>({});

  const onEnter = (id: MetierId, el: HTMLElement) => {
    const now = performance.now();
    if (now - (last.current[id] ?? 0) < 900) return;
    last.current[id] = now;
    const icon = el.querySelector(".mcard__icon");
    storm.strikeElement(icon, { mode: id, intensity: 0.9 });
  };

  return (
    <section className="section">
      <div className="container">
        <SectionHead eyebrow={HOME.metiersEyebrow} title={HOME.metiersTitle} />
        <div className="mcards" data-stagger>
          {METIERS.map((m) => {
            const Icon = METIER_ICONS[m.id];
            return (
              <TiltCard
                key={m.id}
                as={Link}
                to={`/services#${m.id}`}
                className={`card mcard mcard--${m.id}`}
                onPointerEnter={(e) => onEnter(m.id, e.currentTarget)}
                onClick={() => storm.playMetier(m.id, 6000)}
                data-transition-delay="1000"
                data-no-strike
              >
                <span className="mcard__top">
                  <span className="mcard__icon">
                    <Icon width={30} height={30} />
                  </span>
                  <span className="mcard__num">{m.num}</span>
                </span>
                <span className="mcard__title">{m.title}</span>
                <span className="mcard__tagline">{m.teaser}</span>
                <span className="mcard__more">
                  {METIER_LINK_LABEL} <ArrowUpRight />
                </span>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
