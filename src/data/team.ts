import type { TeamMember } from "./types";

export const TEAM_HEAD = { eyebrow: "Direction", title: "Une équipe de terrain, une direction engagée" };

/**
 * Photos : public/images/equipe/*.webp (versions allégées des originaux .png/.jpeg du même dossier).
 * Sans `photo`, la carte affiche le monogramme des initiales.
 * Sans `name` (chaîne vide), la fonction sert de titre à la carte.
 * `cutout` : la même photo détourée (*-cut.webp) — au survol, la personne sort du cadre.
 */
export const TEAM: TeamMember[] = [
  {
    name: "GNENGUELE MBANDJAGOYE Grequet Hulriche",
    role: "Directeur Général, fondateur",
    lead: true,
    photo: "/images/equipe/dg.webp",
  },
  {
    name: "NJOKA KEYI Vanessa Jennifer",
    role: "Directrice Générale Adjointe",
    photo: "/images/equipe/dga.webp",
    cutout: "/images/equipe/dga.webp",
  },
  {
    name: "EGBETOKE Kokoroko Koffi",
    role: "Directeur audit et contrôle de gestion",
    photo: "/images/equipe/df.webp",
    cutout: "/images/equipe/df-cut.webp",
  },
  {
    name: "MBA MBA Jean Noël",
    role: "Directeur des projets et des marchés",
    photo: "/images/equipe/dpm.webp",
    cutout: "/images/equipe/dpm-cut.webp",
  },
  {
    name: "MEZUI ME NDONG Edmond",
    role: "Directeur de Développement des Agences",
    photo: "/images/equipe/dda.webp",
    cutout: "/images/equipe/dda.webp",
  },
  {
    name: "Duthie-Chancel MBOMBET",
    role: "Directrice achat, logistique et patrimoine",
    photo: "/images/equipe/dl.webp",
    cutout: "/images/equipe/dl.webp",
  },
  {
    name: "Jestille Ludna NKOMA MENSHA",
    role: "Responsable des ressources humaines",
    photo: "/images/equipe/rrh.webp",
    cutout: "/images/equipe/rrh-cut.webp",
  },
  {
    name: "Ulrich Régis MANGADI",
    role: "Directeur d'Exploitation",
    photo: "/images/equipe/de.webp",
    cutout: "/images/equipe/de.webp",
  },
  {
    name: "KAGHA NDJINGA GUY Martial",
    role: "Responsable du département Marketing, Communication et Transformation Numérique",
    photo: "/images/equipe/rdmctn.webp",
    cutout: "/images/equipe/rdmctn.webp",
  },
  {
    name: "Mezui Ovono Gustave",
    role: "Chef d'agence Région Littorale (Port-Gentil)",
    photo: "/images/equipe/capog.webp",
    cutout: "/images/equipe/capog-cut.webp",
  },
  /*{ name: "Ighedy Eric", role: "Chef d'agence Moanda" },*/
  {
    name: "MPEHA TALYS Orphé Joèl",
    role: "Chef d'agence Grand Nord (Oyem)",
    photo: "/images/equipe/caoy.webp",
    cutout: "/images/equipe/caoy.webp",
  },
];

/** Initiales du monogramme : première lettre des deux premiers mots. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}
