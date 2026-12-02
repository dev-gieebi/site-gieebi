import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { onOpenCookiePreferences, saveConsent, useConsent } from "../../lib/consent";
import { useHydrated } from "../../lib/useHydrated";
import { Close } from "../ui/Icons";
import "./CookieBanner.css";

const CATEGORIES = [
  {
    key: "necessary" as const,
    title: "Nécessaires",
    text: "Mémorisent vos choix de cookies. Toujours actifs : le site ne peut pas fonctionner correctement sans eux.",
  },
  {
    key: "functional" as const,
    title: "Fonctionnels",
    text: "Google reCAPTCHA : protège les formulaires de la page Contact contre les robots. Sans eux, vous pourrez l'activer au moment d'envoyer un message.",
  },
  {
    key: "analytics" as const,
    title: "Mesure d'audience",
    text: "Google Analytics : statistiques de fréquentation anonymisées pour améliorer le site.",
  },
];

/**
 * Bandeau de consentement (première visite) + fenêtre « Gérer les cookies ».
 * Refuser est aussi simple qu'accepter ; rien de facultatif n'est chargé avant le choix.
 */
export function CookieBanner() {
  const hydrated = useHydrated();
  const consent = useConsent();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [draft, setDraft] = useState({ functional: false, analytics: false });

  const openPrefs = () => {
    setDraft({ functional: consent?.functional ?? false, analytics: consent?.analytics ?? false });
    dialog.current?.showModal();
  };

  useEffect(() => onOpenCookiePreferences(openPrefs));

  const decide = (choice: { functional: boolean; analytics: boolean }) => {
    saveConsent(choice);
    dialog.current?.close();
  };

  return (
    <>
      {hydrated && !consent && (
        <section className="cookies" aria-labelledby={`${titleId}-b`} data-no-strike data-lenis-prevent>
          <h2 id={`${titleId}-b`} className="cookies__title">
            Vos données, votre choix
          </h2>
          <p className="cookies__text">
            Nous utilisons des cookies pour mesurer l'audience du site et protéger nos formulaires contre les
            robots. Ils ne sont déposés qu'avec votre accord.{" "}
            <Link to="/politique-de-confidentialite#cookies">En savoir plus</Link>
          </p>
          <div className="cookies__actions">
            <button
              type="button"
              className="cookies__btn"
              onClick={() => decide({ functional: false, analytics: false })}
            >
              Tout refuser
            </button>
            <button
              type="button"
              className="cookies__btn"
              onClick={() => decide({ functional: true, analytics: true })}
            >
              Tout accepter
            </button>
          </div>
        </section>
      )}

      <dialog
        ref={dialog}
        className="cookies-prefs"
        aria-labelledby={titleId}
        data-no-strike
        data-lenis-prevent
      >
        <form
          method="dialog"
          className="cookies-prefs__body"
          onSubmit={(e) => {
            e.preventDefault();
            decide(draft);
          }}
        >
          <button
            type="button"
            className="cookies-prefs__close"
            onClick={() => dialog.current?.close()}
            aria-label="Fermer sans enregistrer"
          >
            <Close width={20} height={20} />
          </button>
          <h2 id={titleId} className="cookies__title">
            Gérer les cookies
          </h2>
          <p className="cookies__text">
            Choisissez les catégories que vous acceptez. Vous pouvez changer d'avis à tout moment depuis la
            politique de confidentialité (section « Cookies et traceurs »).
          </p>
          <ul className="cookies-prefs__list">
            {CATEGORIES.map((c) => {
              const fixed = c.key === "necessary";
              const checked = fixed ? true : draft[c.key];
              return (
                <li key={c.key} className="cookies-prefs__item">
                  <label className="cookies-prefs__label">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={checked}
                      disabled={fixed}
                      onChange={(e) => !fixed && setDraft((d) => ({ ...d, [c.key]: e.target.checked }))}
                    />
                    <span className="cookies-prefs__switch" aria-hidden="true" />
                    <span>
                      <strong>{c.title}</strong>
                      {fixed && <em> — toujours actifs</em>}
                      <span className="cookies-prefs__desc">{c.text}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="cookies__actions">
            <button
              type="button"
              className="cookies__btn"
              onClick={() => decide({ functional: false, analytics: false })}
            >
              Tout refuser
            </button>
            <button type="submit" className="cookies__btn cookies__btn--ghost">
              Enregistrer mes choix
            </button>
            <button
              type="button"
              className="cookies__btn"
              onClick={() => decide({ functional: true, analytics: true })}
            >
              Tout accepter
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
