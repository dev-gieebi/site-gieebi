import type { Route } from "./+types/equipe";
import { CTAS, PAGES } from "../data/site";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/sections/PageHero";
import { Team } from "../components/sections/Team";
import { CtaBand } from "../components/sections/CtaBand";

const P = PAGES.equipe;

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: P.metaTitle, description: P.metaDescription, path: "/equipe" });

export default function Equipe() {
  return (
    <Page>
      <PageHero page={P} />
      <Team />
      <CtaBand cta={CTAS.equipe} />
    </Page>
  );
}
