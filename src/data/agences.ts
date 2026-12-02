import type { Agence } from "./types";

export const AGENCES: Agence[] = [
  {
    id: "libreville",
    name: "Siège G.I.E.E.B.I Libreville",
    short: "Libreville",
    region: "Estuaire",
    address: "Lalala à droite, à côté du complexe scolaire le Rocher",
    mapUrl: "https://maps.app.goo.gl/ieQ3a3VRgouc3tdA7", // Lien Google Maps (Partager → Copier le lien)
    email: "gieebi.gab@gmail.com",
    phones: ["(+241) 077 71 88 03", "066 55 06 09", "011 74 39 48"],
    slot: "left",
    color: "#1F5A93",
  },
  {
    id: "oyem",
    name: "G.I.E.E.B.I Oyem",
    short: "Oyem",
    region: "Woleu-Ntem · Grand Nord",
    address: "Carrefour Abattoir",
    mapUrl: "", // Lien Google Maps (Partager → Copier le lien)
    email: "gieebi.grandnord@gieebi.com",
    phones: ["(+241) 061 00 01 14"],
    slot: "top",
    color: "#2B8FD9",
  },
  {
    id: "port-gentil",
    name: "G.I.E.E.B.I Région Littorale",
    short: "Port-Gentil",
    region: "Ogooué-Maritime",
    address: "PG2, après le 1er hangar de Foberd",
    mapUrl: "", // Lien Google Maps (Partager → Copier le lien)
    email: "gieebi_pog@gieebi.com",
    phones: ["(+241) 062 18 07 20", "060 00 13 04"],
    slot: "bottom-left",
    color: "#7FE3E8",
  },
  {
    id: "moanda",
    name: "G.I.E.E.B.I Moanda",
    short: "Moanda",
    region: "Haut-Ogooué",
    address: "L'Oasis, à la cité SETRAG",
    mapUrl: "", // Lien Google Maps (Partager → Copier le lien)
    email: "gieebi_moanda@gieebi.com",
    phones: ["(+241) 061 00 12 21", "060 00 19 42"],
    slot: "right",
    color: "#141414",
  },
];

/** Lien qui ouvre l'agence dans Google Maps (appli sur mobile, site sur ordinateur). */
export function mapsHref(a: Agence): string {
  if (a.mapUrl) return a.mapUrl;
  const query = `${a.name}, ${a.address}, ${a.short}, Gabon`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Convertit « (+241) 077 71 88 03 » ou « 066 55 06 09 » en lien tel: international. */
export function telHref(phone: string): string {
  const digits = phone.replace(/\(\+241\)/, "").replace(/\D/g, "");
  return `tel:+241${digits}`;
}
