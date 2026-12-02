export type MetierId = "eau" | "elec" | "gc";
export type StormMode = "base" | MetierId;

export interface NavItem {
  label: string;
  to: string;
}

export interface Stat {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

export interface PageIntro {
  /** Numéro affiché en contour, ex. « 02 ». */
  num: string;
  eyebrow: string;
  title: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
}

export interface Metier {
  id: MetierId;
  num: string;
  short: string;
  title: string;
  /** Phrase de la carte sur l'accueil (différente de la page Services). */
  teaser: string;
  tagline: string;
  description: string;
  items: string[];
  modeLabel: string;
}

export interface HistoryStep {
  year: string;
  title: string;
  text: string;
}

export interface TeamMember {
  name: string;
  role: string;
  /** Carte double, fond bleu plein. */
  lead?: boolean;
  /** Photo dans public/images/equipe (sans photo : monogramme des initiales). */
  photo?: string;
  /** Même photo détourée (fond transparent) : la personne « sort » du cadre au survol. */
  cutout?: string;
}

export interface Agence {
  id: string;
  name: string;
  /** Nom court affiché près de l'épingle. */
  short: string;
  region: string;
  address: string;
  email: string;
  phones: string[];
  /**
   * Lien Google Maps exact (Google Maps → clic sur le lieu → « Partager » → « Copier le lien »).
   * Vide = recherche Google Maps à partir de l'adresse.
   */
  mapUrl?: string;
  /** Position de la pastille autour de la carte (ordinateur). */
  slot: "left" | "top" | "bottom-left" | "right";
  /** Couleur du point sur la carte. */
  color: string;
}

export interface CtaContent {
  eyebrow: string;
  title: string;
  text: string;
  primary: string;
  secondary: { label: string; to: string } | { label: string; tel: string };
}

export interface Valeur {
  title: string;
  text: string;
}

export interface Realisation {
  src: string;
  alt: string;
  category: string;
  width: number;
  height: number;
  /** Occupe deux colonnes dans la galerie. */
  wide?: boolean;
  tall?: boolean;
  /** Affichée uniquement dans l'aperçu de l'accueil (pas sur la page Réalisations). */
  featured?: boolean;
}

export interface Temoignage {
  quote: string;
  author: string;
  context: string;
}

export interface Partenaire {
  name: string;
  /** Logo dans public/images/partenaires (laisser vide pour afficher le nom). */
  logo?: string;
}

export interface RseAction {
  title: string;
  text: string;
  image: string;
  alt: string;
}
