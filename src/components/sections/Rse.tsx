import { RSE, RSE_HEAD } from "../../data/rse";
import { TiltCard } from "../fx/TiltCard";
import { SectionHead } from "../ui/SectionHead";
import "./sections.css";
import { responsiveImg } from "../../lib/images";

/** Politique RSE : 3 cartes photo. */
export function Rse() {
  return (
    <section id="rse" className="section section--alt" aria-labelledby="rse-title">
      <div className="container">
        <SectionHead eyebrow={RSE_HEAD.eyebrow} title={RSE_HEAD.title} text={RSE_HEAD.text} id="rse-title" />
        <div className="rse" data-stagger>
          {RSE.map((r, i) => (
            <TiltCard key={r.title} as="article" className="card rse__card">
              <div className="rse__media">
                <img
                  src={r.image}
                  {...responsiveImg(r.image, "(max-width: 760px) 100vw, 33vw")}
                  alt={r.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
                <span className="rse__num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="rse__body">
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
