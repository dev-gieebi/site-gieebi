import type { Route } from "./+types/conditions-generales";
import { TERMS } from "../data/legal";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { LegalPage } from "../components/sections/LegalPage";

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: TERMS.page.metaTitle, description: TERMS.page.metaDescription, path: TERMS.path });

export default function TermsAndConditions() {
  return (
    <Page>
      <LegalPage doc={TERMS} />
    </Page>
  );
}
