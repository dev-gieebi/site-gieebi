import type { ReactNode } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts } from "react-router";
import type { Route } from "./+types/root";
import { SITE } from "./data/site";
import { organizationJsonLd } from "./lib/seo";

import "@fontsource/geist/latin-300.css";
import "@fontsource/geist/latin-400.css";
import "@fontsource/geist/latin-500.css";
import "@fontsource/geist/latin-700.css";
import "@fontsource/geist/latin-800.css";
import "@fontsource/geist/latin-900.css";
import "@fontsource/geist-mono/latin-400.css";
import "@fontsource/geist-mono/latin-500.css";
import "@fontsource/abril-fatface/latin-400.css";
import "./styles/tokens.css";
import "./styles/global.css";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "any" },
  { rel: "icon", href: SITE.logo, type: "image/png" },
  { rel: "apple-touch-icon", href: SITE.logo },
];

/**
 * Masque les éléments de l'en-tête avant l'hydratation pour éviter un « flash »
 * (retiré par le layout une fois les animations prêtes ; filet de sécurité CSS à 4 s).
 */
const PRE_HYDRATION = `document.documentElement.classList.add('js-pending');`;

export function Layout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning : le script PRE_HYDRATION ajoute volontairement « js-pending » avant React.
    <html lang="fr" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#1F3792" />
        <Meta />
        <Links />
        <script dangerouslySetInnerHTML={{ __html: PRE_HYDRATION }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationJsonLd() }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return null;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Une erreur est survenue";
  let details = "Veuillez recharger la page ou revenir à l'accueil.";
  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Page introuvable" : `Erreur ${error.status}`;
    details = error.statusText || details;
  }
  return (
    <main className="error-boundary">
      <h1>{title}</h1>
      <p>{details}</p>
      <a href="/" className="btn btn--red" data-native>
        <span className="btn__label">Retour à l'accueil</span>
      </a>
    </main>
  );
}
