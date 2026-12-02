import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { Link } from "react-router";
import { grantConsent, useConsent } from "../../lib/consent";

/** API minimale de grecaptcha (reCAPTCHA v2, rendu explicite). */
interface Grecaptcha {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
      hl?: string;
    },
  ) => number;
  reset: (id?: number) => void;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
    onRecaptchaLoad?: () => void;
  }
}

const SCRIPT_SRC = "https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit&hl=fr";

/** Charge le script Google une seule fois, même avec plusieurs widgets sur la page. */
let loader: Promise<Grecaptcha> | null = null;
function loadRecaptcha(): Promise<Grecaptcha> {
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    if (window.grecaptcha?.render) return resolve(window.grecaptcha);
    window.onRecaptchaLoad = () => resolve(window.grecaptcha!);
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.onerror = () => {
      loader = null;
      reject(new Error("reCAPTCHA indisponible"));
    };
    document.head.appendChild(s);
  });
  return loader;
}

export interface RecaptchaHandle {
  reset: () => void;
}

interface Props {
  /** Reçoit le jeton quand la case est cochée, `null` quand il expire ou est réinitialisé. */
  onToken: (token: string | null) => void;
  ref?: Ref<RecaptchaHandle>;
  className?: string;
}

/**
 * Case « Je ne suis pas un robot » (reCAPTCHA v2). Clé publique : VITE_RECAPTCHA_SITE_KEY.
 * Google n'est chargé qu'avec le consentement « Fonctionnels » ; sinon un bouton permet de l'activer.
 */
export function Recaptcha(props: Props) {
  const allowed = useConsent()?.functional === true;
  if (!allowed) {
    return (
      <div className={`recaptcha-optin ${props.className ?? ""}`}>
        <p>
          Pour envoyer ce formulaire, activez la vérification anti-robot Google reCAPTCHA (dépôt de cookies
          Google). <Link to="/politique-de-confidentialite#cookies">En savoir plus</Link>
        </p>
        <button
          type="button"
          className="recaptcha-optin__btn"
          onClick={() => grantConsent("functional")}
          data-no-strike
        >
          Activer la vérification
        </button>
      </div>
    );
  }
  return <RecaptchaWidget {...props} />;
}

function RecaptchaWidget({ onToken, ref, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetId.current !== null) window.grecaptcha?.reset(widgetId.current);
      cb.current(null);
    },
  }));

  useEffect(() => {
    const sitekey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
    if (!sitekey) {
      console.warn("VITE_RECAPTCHA_SITE_KEY manquante : reCAPTCHA non affiché.");
      return;
    }
    let alive = true;
    loadRecaptcha()
      .then((g) => {
        if (!alive || !box.current || widgetId.current !== null) return;
        widgetId.current = g.render(box.current, {
          sitekey,
          hl: "fr",
          callback: (t) => cb.current(t),
          "expired-callback": () => cb.current(null),
          "error-callback": () => cb.current(null),
        });
      })
      .catch(() => cb.current(null));
    return () => {
      alive = false;
    };
  }, []);

  return <div ref={box} className={className} />;
}
