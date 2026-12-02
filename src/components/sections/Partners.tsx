import { PARTENAIRES } from "../../data/partenaires";
import { PARTNERS_HEAD } from "../../data/site";
import { Marquee } from "../fx/Marquee";
import "./sections.css";

/** Ruban de logos partenaires en niveaux de gris, couleur au survol. */
export function Partners() {
  return (
    <section className="partners" aria-label={PARTNERS_HEAD.title}>
      <div className="container partners__head">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow__dot" aria-hidden="true" />
          {PARTNERS_HEAD.eyebrow}
        </p>
      </div>
      <Marquee duration={40} reverse pauseOnHover>
        {PARTENAIRES.map((p) => (
          <div key={p.name} className="partners__logo">
            {p.logo ? (
              <img src={p.logo} alt={p.name} width={180} height={72} loading="lazy" decoding="async" />
            ) : (
              <span>{p.name}</span>
            )}
          </div>
        ))}
      </Marquee>
    </section>
  );
}
