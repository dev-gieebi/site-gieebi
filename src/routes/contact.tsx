import type { Route } from "./+types/contact";
import { PAGES } from "../data/site";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { PageHero } from "../components/sections/PageHero";
import { ContactCards } from "../components/sections/ContactCards";
import { ContactForms } from "../components/sections/ContactForms";
import { GabonMap3D } from "../components/sections/GabonMap3D";

const P = PAGES.contact;

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: P.metaTitle, description: P.metaDescription, path: "/contact" });

export default function Contact() {
  return (
    <Page>
      <PageHero page={P} />
      <ContactCards />
      <ContactForms />
      <GabonMap3D />
    </Page>
  );
}
