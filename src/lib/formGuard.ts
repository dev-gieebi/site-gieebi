/**
 * Règles communes aux formulaires.
 * ⚠️ Ces contrôles tournent dans le navigateur : ils améliorent l'expérience et freinent les envois
 * en rafale, mais ne remplacent pas une vérification côté serveur (assurée ici par EmailJS :
 * reCAPTCHA vérifié avec la clé secrète, limites de débit et de taille du service).
 */

/** Longueurs maximales des champs (au-delà : refus avec message clair). */
export const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 } as const;

export const tooLong = (max: number) => `${max} caractères maximum.`;

/** Délai minimal entre deux envois réussis du même formulaire. */
const COOLDOWN_MS = 60_000;
const key = (form: string) => `gieebi_sent_${form}`;

/** Millisecondes restantes avant de pouvoir renvoyer ce formulaire (0 = autorisé). */
export function cooldownLeft(form: string): number {
  try {
    const last = Number(sessionStorage.getItem(key(form)) ?? 0);
    return Math.max(0, last + COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

export function startCooldown(form: string) {
  try {
    sessionStorage.setItem(key(form), String(Date.now()));
  } catch {
    /* stockage indisponible : pas de limitation locale */
  }
}
