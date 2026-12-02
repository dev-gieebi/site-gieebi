import { Fragment, type ReactNode } from "react";
import type { LegalBlock, LegalDoc } from "../../data/legal";
import { openCookiePreferences } from "../../lib/consent";
import { PageHero } from "./PageHero";
import "./LegalPage.css";

const TODO = /(\[À COMPLÉTER[^\]]*\])/;

/** Met en évidence les informations restant à compléter. */
function withTodos(text: string): ReactNode {
  return text.split(TODO).map((part, i) =>
    TODO.test(part) ? (
      <mark key={i} className="legal__todo">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{withTodos(block)}</p>;
  return (
    <ul>
      {block.list.map((item) => (
        <li key={item}>{withTodos(item)}</li>
      ))}
    </ul>
  );
}

/** Page juridique : sommaire + sections, contenu piloté par src/data/legal.ts. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <PageHero page={doc.page} />
      <section className="section legal">
        <div className="container legal__grid">
          <nav className="legal__toc" aria-label="Sommaire">
            <p className="legal__updated">
              Mise à jour : <time>{doc.updated}</time>
            </p>
            <ol>
              {doc.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} data-native>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="legal__body">
            {doc.sections.map((s) => (
              <section key={s.id} id={s.id} className="legal__section" aria-labelledby={`${s.id}-t`}>
                <h2 id={`${s.id}-t`}>{s.title}</h2>
                {s.blocks.map((b, i) => (
                  <Block key={i} block={b} />
                ))}
                {s.action === "cookie-preferences" && (
                  <button
                    type="button"
                    className="legal__action"
                    onClick={openCookiePreferences}
                    data-no-strike
                  >
                    Modifier mes choix de cookies
                  </button>
                )}
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
