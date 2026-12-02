import { TEMOIGNAGES } from "../../data/temoignages";
import { TESTIMONIALS_HEAD } from "../../data/site";
import { Marquee } from "../fx/Marquee";
import { SectionHead } from "../ui/SectionHead";
import "./sections.css";

/** Témoignages en ruban défilant (ralentit au survol). */
export function Testimonials() {
  return (
    <section className="section section--alt testi">
      <div className="container">
        <SectionHead eyebrow={TESTIMONIALS_HEAD.eyebrow} title={TESTIMONIALS_HEAD.title} />
      </div>
      <Marquee duration={60} pauseOnHover label={TESTIMONIALS_HEAD.title}>
        {TEMOIGNAGES.map((t) => (
          <figure key={t.quote} className="card testi__card">
            <span className="testi__mark" aria-hidden="true">
              “
            </span>
            <blockquote>{t.quote}</blockquote>
            <figcaption>
              <strong>{t.author}</strong>
              <span>{t.context}</span>
            </figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}
