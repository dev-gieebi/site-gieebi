import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("layouts/RootLayout.tsx", [
    index("routes/home.tsx"),
    route("services", "routes/services.tsx"),
    route("realisations", "routes/realisations.tsx"),
    route("a-propos", "routes/a-propos.tsx"),
    route("equipe", "routes/equipe.tsx"),
    route("contact", "routes/contact.tsx"),
    route("politique-de-confidentialite", "routes/politique-de-confidentialite.tsx"),
    route("conditions-generales", "routes/conditions-generales.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
