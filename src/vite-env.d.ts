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
  /** Modèle EmailJS du formulaire de contact. */
  readonly VITE_EMAILJS_TEMPLATE_CONTACT?: string;
  /** Service EmailJS relié à gieebigab.recrutement@gmail.com. */
  readonly VITE_EMAILJS_SERVICE_RECRUTEMENT?: string;
  /** Modèle EmailJS du formulaire emploi / stage (avec pièce jointe « cv »). */
  readonly VITE_EMAILJS_TEMPLATE_RECRUTEMENT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
