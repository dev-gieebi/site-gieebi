import type { HistoryStep, Valeur } from "./types";

export const VALEURS_HEAD = {
  eyebrow: "Nos valeurs",
  title: "Ce qui guide chacun de nos chantiers",
};

export const VALEURS: Valeur[] = [
  {
    title: "Rigueur",
    text: "Chaque étape est contrôlée, du piquetage à la réception, selon les règles de l'art.",
  },
  {
    title: "Sécurité",
    text: "Équipements de protection, consignation électrique, balisage : la sécurité des équipes et des riverains passe avant tout.",
  },
  {
    title: "Proximité",
    text: "Des équipes implantées en région, qui connaissent le terrain et interviennent vite.",
  },
  {
    title: "Transmission",
    text: "Nous formons sur nos chantiers la nouvelle génération de techniciens gabonais.",
  },
];

export const HISTORY_HEAD = {
  eyebrow: "Notre histoire",
  title: "Quatorze ans de croissance, agence après agence",
};

export const HISTORY: HistoryStep[] = [
  { year: "2012", title: "Création", text: "Création de GIEEBI à Libreville." },
  {
    year: "2017",
    title: "SUARL",
    text: "Passage en SUARL, au capital de 1 000 000 FCFA.",
  },
  {
    year: "2018",
    title: "GIEEBI Moanda",
    text: "Ouverture de l'agence autonome GIEEBI Moanda, dans le Haut-Ogooué.",
  },
  {
    year: "2020",
    title: "SARL",
    text: "Ouverture du capital à des associés : SARL au capital de 100 000 000 FCFA.",
  },
  {
    year: "2022",
    title: "Port-Gentil",
    text: "Troisième agence à Port-Gentil, pour couvrir la région littorale.",
  },
  {
    year: "2026",
    title: "Oyem",
    text: "Ouverture de l'agence d'Oyem, au service de la région Nord.",
  },
];
