import { useSyncExternalStore } from "react";

/**
 * Gestion du consentement aux cookies (source unique de vérité).
 *
 * Catégories :
 *  - nécessaires   : toujours actifs (ce cookie de consentement) — pas de choix à demander ;
 *  - analytics     : mesure d'audience (Google Analytics) ;
 *  - functional    : services tiers utiles (Google reCAPTCHA sur les formulaires).
 * Le site n'utilise aucun traceur marketing : la catégorie n'est donc pas proposée.
 *
 * Le choix est stocké 13 mois dans le cookie first-party « gieebi_consent », avec sa date,
 * puis redemandé. Changer de VERSION redemande le consentement à tous (ex. nouveau traceur).
 */
export type ConsentCategory = "analytics" | "functional";

export interface Consent {
  v: number;
  /** Date ISO du choix (preuve côté navigateur, à conserver en plus du registre interne). */
  date: string;
  analytics: boolean;
  functional: boolean;
}

const COOKIE = "gieebi_consent";
const VERSION = 1;
const MAX_AGE_DAYS = 395; // 13 mois
const OPEN_EVENT = "gieebi:cookie-preferences";

let current: Consent | null | undefined; // undefined = pas encore lu
const listeners = new Set<() => void>();

function read(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw.slice(COOKIE.length + 1))) as Consent;
    const age = Date.now() - new Date(c.date).getTime();
    if (c.v !== VERSION || !(age >= 0 && age < MAX_AGE_DAYS * 864e5)) return null;
    return { v: c.v, date: c.date, analytics: !!c.analytics, functional: !!c.functional };
  } catch {
    return null;
  }
}

export function getConsent(): Consent | null {
  if (current === undefined) current = read();
  return current;
}

/** true si l'utilisateur a accepté la catégorie (false tant qu'il n'a pas choisi). */
export function hasConsent(category: ConsentCategory): boolean {
  return getConsent()?.[category] === true;
}

/** Enregistre un choix complet ; les écouteurs (analytics, reCAPTCHA…) réagissent aussitôt. */
export function saveConsent(choice: Pick<Consent, ConsentCategory>) {
  const c: Consent = { v: VERSION, date: new Date().toISOString(), ...choice };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(c))}; Max-Age=${MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
  current = c;
  listeners.forEach((fn) => fn());
}

/** Accorde une seule catégorie en conservant les autres choix (ex. bouton « Activer reCAPTCHA »). */
export function grantConsent(category: ConsentCategory) {
  const c = getConsent();
  saveConsent({ analytics: c?.analytics ?? false, functional: c?.functional ?? false, [category]: true });
}

export function subscribeConsent(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Choix courant en React (null avant le choix, et pendant le pré-rendu). */
export function useConsent(): Consent | null {
  return useSyncExternalStore(subscribeConsent, getConsent, () => null);
}

/** Ouvre la fenêtre « Gérer les cookies » (bouton de la politique de confidentialité). */
export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
export function onOpenCookiePreferences(fn: () => void) {
  window.addEventListener(OPEN_EVENT, fn);
  return () => window.removeEventListener(OPEN_EVENT, fn);
}
