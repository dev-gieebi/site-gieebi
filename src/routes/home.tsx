import type { Route } from "./+types/home";
import { CTAS, HOME, MARQUEE_WORDS } from "../data/site";
import { buildMeta } from "../lib/seo";
import { Page } from "../components/layout/Page";
import { Marquee } from "../components/fx/Marquee";
import { HomeHero } from "../components/sections/HomeHero";
import { Declaration } from "../components/sections/Declaration";
import { ServicesTeaser } from "../components/sections/ServicesTeaser";
import { Stats } from "../components/sections/Stats";
import { Gallery } from "../components/sections/Gallery";
import { Testimonials } from "../components/sections/Testimonials";
import { Partners } from "../components/sections/Partners";
import { CtaBand } from "../components/sections/CtaBand";
import { SectionHead } from "../components/ui/SectionHead";
import { Button } from "../components/ui/Button";

export const meta: Route.MetaFunction = () =>
  buildMeta({ title: HOME.metaTitle, description: HOME.metaDescription, path: "/" });

/** Accueil : seules les sections propres à l'accueil (chiffres, témoignages, partenaires, déclaration). */
export default function Home() {
  return (
    <Page className="page--home">
      <HomeHero />

      <Marquee reactive duration={26} className="band" label={HOME.marqueeLabel}>
        {MARQUEE_WORDS.map((w, i) => (
          <span key={w} className="band__item">
            <span className={i % 2 ? "band__word band__word--outline" : "band__word"}>{w}</span>
            <span className="band__star" aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </Marquee>

      <Declaration />
      <ServicesTeaser />
      <Stats />

      <section className="section">
        <div className="container">
          <div className="section-row">
            <SectionHead eyebrow={HOME.realisationsEyebrow} title={HOME.realisationsTitle} />
            <div data-reveal>
              <Button to="/realisations" variant="outline" icon="up-right">
                {HOME.realisationsCta}
              </Button>
            </div>
          </div>
          <Gallery variant="preview" />
        </div>
      </section>

      <Testimonials />
      <Partners />
      <CtaBand cta={CTAS.home} />
    </Page>
  );
}
