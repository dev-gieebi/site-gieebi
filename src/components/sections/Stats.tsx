import { STATS, STATS_EYEBROW } from "../../data/site";
import { Counter } from "../fx/Counter";
import "./sections.css";

/** Bande bleue des chiffres clés. */
export function Stats() {
  return (
    <section className="stats" aria-label={STATS_EYEBROW}>
      <div className="grid-bg grid-bg--light" aria-hidden="true" />
      <div className="container">
        <p className="eyebrow eyebrow--light" data-reveal>
          <span className="eyebrow__dot" aria-hidden="true" />
          {STATS_EYEBROW}
        </p>
        <dl className="stats__grid" data-stagger>
          {STATS.map((s) => (
            <div key={s.label} className="stats__item">
              <dt className="stats__label">{s.label}</dt>
              <dd className="stats__value">
                <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
