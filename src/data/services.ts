import type { Metier } from "./types";

export const METIERS: Metier[] = [
  {
    id: "eau",
    num: "01",
    short: "Eau",
    title: "Eau",
    teaser: "Votre eau captée, acheminée et maîtrisée.",
    tagline: "Réseaux, forages et assainissement",
    description:
      "De la source au robinet : nous concevons, posons et entretenons les réseaux d'eau potable et industrielle, avec des interventions sans coupure grâce au perçage en charge.",
    items: [
      "Réseau eau potable",
      "Perçage en charge hydraulique",
      "Forage d'eau",
      "Réparation des fuites",
      "Plomberie sanitaire",
      "Plomberie industrielle",
      "Surpresseurs / pompes publiques",
      "Assainissement",
      "Châteaux d'eau",
    ],
    modeLabel: "EAU",
  },
  {
    id: "elec",
    num: "02",
    short: "Énergie",
    title: "Énergie",
    teaser: "Le courant, partout où vos activités en ont besoin.",
    tagline: "Haute et basse tension",
    description:
      "Des installations électriques sûres et conformes, du tableau de bâtiment au poste de transformation, pour l'industrie comme pour les collectivités.",
    items: [
      "Électricité industrielle",
      "Électricité bâtiment",
      "Groupes électrogènes",
      "Postes de transformation",
      "Haute tension",
      "Basse tension",
      "Énergie solaire",
      "Pylônes",
      "Tous travaux électriques",
    ],
    modeLabel: "ÉNERGIE",
  },
  {
    id: "gc",
    num: "03",
    short: "Bâtir",
    title: "Bâtir",
    teaser: "Des ouvrages solides, livrés dans les délais.",
    tagline: "Bâtiment tous corps d'état",
    description:
      "Gros œuvre, second œuvre et finitions : nous livrons des bâtiments durables, du logement à l'hôtel, et réhabilitons les ouvrages existants.",
    items: [
      "Construction de bâtiments",
      "Réhabilitation",
      "Logements",
      "Hôtels",
      "Infrastructures urbaines",
      "Bâtiment tous corps d'état",
    ],
    modeLabel: "BÂTIR",
  },
];

export const METIERS_LIST_LABEL = "Prestations";
export const METIER_LINK_LABEL = "Découvrir";
