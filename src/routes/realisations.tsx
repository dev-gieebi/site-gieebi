import type { Route } from "./+types/realisations";
import { CTAS, PAGES } from "../data/site";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/sections/PageHero";
import { Gallery } from "../components/sections/Gallery";
import { CtaBand } from "../components/sections/CtaBand";

const P = PAGES.realisations;

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: P.metaTitle, description: P.metaDescription, path: "/realisations" });

export default function Realisations() {
  return (
    <Page>
      <PageHero page={P} />
      <section className="section" aria-label="Galerie des réalisations">
        <div className="container">
          <Gallery />
        </div>
      </section>
      <CtaBand cta={CTAS.realisations} />
    </Page>
  );
}
