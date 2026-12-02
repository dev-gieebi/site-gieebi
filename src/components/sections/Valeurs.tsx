import { VALEURS, VALEURS_HEAD } from "../../data/history";
import { TiltCard } from "../fx/TiltCard";
import { SectionHead } from "../ui/SectionHead";
import "./sections.css";

/** Valeurs de l'entreprise (page À propos uniquement). */
export function Valeurs() {
  return (
    <section className="section" aria-labelledby="valeurs-title">
      <div className="container">
        <SectionHead eyebrow={VALEURS_HEAD.eyebrow} title={VALEURS_HEAD.title} id="valeurs-title" />
        <ol className="valeurs" data-stagger>
          {VALEURS.map((v, i) => (
            <li key={v.title}>
              <TiltCard as="article" className="card valeur">
                <span className="valeur__num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="valeur__title">
                  {v.title}
                  <span className="red-dot">.</span>
                </h3>
                <p className="valeur__text">{v.text}</p>
              </TiltCard>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
