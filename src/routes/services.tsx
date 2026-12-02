import type { Route } from "./+types/services";
import { CTAS, PAGES } from "../data/site";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/sections/PageHero";
import { Metiers } from "../components/sections/Metiers";
import { CtaBand } from "../components/sections/CtaBand";

const P = PAGES.services;

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: P.metaTitle, description: P.metaDescription, path: "/services" });

export default function Services() {
  return (
    <Page>
      <PageHero page={P} />
      <Metiers />
      <CtaBand cta={CTAS.services} />
    </Page>
  );
}
