import type { Route } from "./+types/a-propos";
import { CTAS, PAGES } from "../data/site";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/sections/PageHero";
import { History } from "../components/sections/History";
import { Valeurs } from "../components/sections/Valeurs";
import { Rse } from "../components/sections/Rse";
import { CtaBand } from "../components/sections/CtaBand";

const P = PAGES.apropos;

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: P.metaTitle, description: P.metaDescription, path: "/a-propos" });

export default function APropos() {
  return (
    <Page>
      <PageHero page={P} />
      <History />
      <Valeurs />
      <Rse />
      <CtaBand cta={CTAS.apropos} />
    </Page>
  );
}
