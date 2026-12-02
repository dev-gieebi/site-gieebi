import type { Route } from "./+types/politique-de-confidentialite";
import { PRIVACY } from "../data/legal";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { LegalPage } from "../components/sections/LegalPage";

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: PRIVACY.page.metaTitle, description: PRIVACY.page.metaDescription, path: PRIVACY.path });

export default function PrivacyPolicy() {
  return (
    <Page>
      <LegalPage doc={PRIVACY} />
    </Page>
  );
}
