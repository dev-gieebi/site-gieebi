import { getConsent, hasConsent, subscribeConsent } from "./consent";

/**
 * Mesure d'audience Google Analytics 4, pilotée par le consentement.
 *  - Rien n'est chargé tant que l'utilisateur n'a pas accepté « Mesure d'audience ».
 *  - Sans VITE_GA_MEASUREMENT_ID, le module ne fait rien.
 *  - Retrait du consentement : GA passe en « denied » et ses cookies sont effacés.
 *  - Aucune donnée personnelle n'est envoyée (pas de nom, e-mail, téléphone ni message).
 */
export type AnalyticsEvent =
  | "page_view"
  | "contact_click"
  | "quote_request"
  | "form_submit"
  | "phone_click"
  | "email_click"
  | "whatsapp_click"
  | "service_view";

type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
let loaded = false;

function load() {
  if (loaded || !GA_ID || typeof window === "undefined") return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js attend l'objet « arguments » (et non un tableau).
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false, anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

function revoke() {
  if (!loaded) return;
  window.gtag?.("consent", "update", { analytics_storage: "denied" });
  // Supprime les cookies _ga / _ga_* sur le domaine courant et le domaine parent.
  const host = location.hostname.replace(/^www\./, "");
  document.cookie.split("; ").forEach((c) => {
    const name = c.split("=")[0];
    if (!/^_ga(_|$)/.test(name)) return;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
    }
  });
}

/** À appeler une fois au démarrage (côté navigateur) : suit les changements de consentement. */
export function initAnalytics() {
  const sync = () => {
    if (hasConsent("analytics")) {
      const first = !loaded;
      load();
      if (!first) window.gtag?.("consent", "update", { analytics_storage: "granted" });
    } else if (getConsent()) revoke();
  };
  sync();
  return subscribeConsent(sync);
}

/** Envoie un événement si (et seulement si) la mesure d'audience est autorisée. */
export function track(event: AnalyticsEvent, params: Params = {}) {
  if (!loaded || !hasConsent("analytics")) return;
  window.gtag?.("event", event, params);
}

let lastPage = "";
export function trackPageView(path: string) {
  if (path === lastPage) return; // pas de double page vue (StrictMode, re-rendus)
  lastPage = path;
  track("page_view", { page_path: path, page_location: location.href, page_title: document.title });
}
/** Réinitialise l'anti-doublon (ex. après acceptation tardive, pour compter la page courante). */
export function resetPageView() {
  lastPage = "";
}
