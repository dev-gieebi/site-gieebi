/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Identifiant de mesure Google Analytics 4 (G-XXXXXXX). Vide = aucune mesure d'audience. */
  readonly VITE_GA_MEASUREMENT_ID?: string;
  /** Clé de site Google reCAPTCHA v2 (case à cocher). */
  readonly VITE_RECAPTCHA_SITE_KEY?: string;
  /** Clé publique EmailJS (Account → General → Public Key). */
  readonly VITE_EMAILJS_PUBLIC_KEY?: string;
  /** Service EmailJS relié à gieebi.contact@gmail.com. */
  readonly VITE_EMAILJS_SERVICE_CONTACT?: string;
  /** Modèle EmailJS commun aux deux formulaires (contact et candidature, avec pièce jointe « cv »). */
  readonly VITE_EMAILJS_TEMPLATE_CONTACT?: string;
  /** Taille max. du CV en Ko, selon le plan EmailJS (Personal : 500, Professional : 2048). Défaut : 500. */
  readonly VITE_CV_MAX_KB?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
