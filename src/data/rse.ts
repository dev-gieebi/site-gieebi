import type { RseAction } from "./types";

export const RSE_HEAD = {
  eyebrow: "Politique RSE",
  title: "Bâtir aussi l'avenir",
  text: "Notre responsabilité ne s'arrête pas à la réception des travaux : nous agissons pour l'environnement et pour la formation des jeunes Gabonais.",
};

export const RSE: RseAction[] = [
  {
    title: "Actions de terrain pour l'environnement",
    text: "Gestion des déchets de chantier, préservation des sites d'intervention et actions de sensibilisation auprès des riverains.",
    image: "/images/rse/environnement.webp",
    alt: "Illustration : plantation et préservation de l'environnement",
  },
  {
    title: "Orientation des jeunes vers les métiers techniques",
    text: "Nous faisons découvrir aux jeunes les métiers de l'eau, de l'électricité et du bâtiment, des filières d'avenir pour le pays.",
    image: "/images/rse/jeunes.webp",
    alt: "Illustration : jeunes découvrant les métiers techniques",
  },
  {
    title: "Immersion des étudiants de l'ITA",
    text: "Nous accueillons les étudiants de l'Institut des Techniques Appliquées (ITA) sur nos chantiers pour des immersions encadrées.",
    image: "/images/rse/ita.svg",
    alt: "Illustration : étudiants en immersion sur un chantier",
  },
];
