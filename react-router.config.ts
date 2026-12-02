import type { Config } from "@react-router/dev/config";

/**
 * Site 100 % statique : chaque route est pré-rendue en HTML (référencement),
 * puis l'application React prend le relais côté navigateur.
 */
export default {
  appDirectory: "src",
  ssr: false,
  prerender: [
    "/",
    "/services",
    "/realisations",
    "/a-propos",
    "/equipe",
    "/contact",
    "/politique-de-confidentialite",
    "/conditions-generales",
    "/404",
  ],
} satisfies Config;
