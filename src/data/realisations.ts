import type { Realisation } from "./types";

/**
 * Galerie des réalisations. Les visuels fournis sont des illustrations techniques :
 * remplacez-les par les photos de chantier (WebP, même nom ou nouveau chemin).
 */
export const REALISATIONS: Realisation[] = [
  {
    src: "/images/realisations/genie-civil-1.webp",
    alt: "Chantier de génie civil : ossature béton d'un bâtiment",
    category: "Génie civil",
    width: 1600,
    height: 1000,
    wide: true,
    featured: true,
  },
  {
    src: "/images/realisations/hydraulique-1.webp",
    alt: "Château d'eau et réseau d'adduction",
    category: "Hydraulique",
    width: 800,
    height: 1000,
    tall: true,
    featured: true,
  },
  {
    src: "/images/realisations/electricite-1.webp",
    alt: "Ligne haute tension et pylônes",
    category: "Électricité",
    width: 800,
    height: 1000,
    tall: true,
    featured: true,
  },
  {
    src: "/images/realisations/electricite-2.webp",
    alt: "Poste de transformation électrique",
    category: "Électricité",
    width: 800,
    height: 1000,
  },
  {
    src: "/images/realisations/hydraulique-2.webp",
    alt: "Forage d'eau et pompe",
    category: "Hydraulique",
    width: 800,
    height: 1000,
  },
  {
    src: "/images/realisations/genie-civil-2.webp",
    alt: "Réhabilitation d'un immeuble de logements",
    category: "Génie civil",
    width: 1600,
    height: 1000,
    wide: true,
  },
  {
    src: "/images/realisations/electricite-3.webp",
    alt: "Champ de panneaux solaires",
    category: "Énergie solaire",
    width: 800,
    height: 1000,
  },
  {
    src: "/images/realisations/hydraulique-3.webp",
    alt: "Pose de canalisations d'assainissement",
    category: "Assainissement",
    width: 800,
    height: 1000,
  },
  {
    src: "/images/realisations/soudure-1.webp",
    alt: "Travail de soudure",
    category: "Soudure",
    width: 800,
    height: 1000,
  },
  {
    src: "/images/realisations/soudure-2.webp",
    alt: "Travail de soudure",
    category: "Soudure",
    width: 800,
    height: 1000,
  },
];
