import { useEffect, useLayoutEffect, useMemo } from "react";
import { Outlet } from "react-router";
import { ReactLenis, useLenis } from "lenis/react";
import type { LenisOptions } from "lenis";
import { UI } from "../data/site";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { StormProvider } from "../lib/storm";
import { TransitionProvider } from "../lib/transition";
import { useReducedMotion } from "../lib/useReducedMotion";
import { LightningCanvas } from "../components/fx/LightningCanvas";
import { CursorHalo } from "../components/fx/CursorHalo";
import { BtpRain } from "../components/fx/BtpRain";
import { MetierFxCanvas } from "../components/fx/MetierFxCanvas";
import { Grain } from "../components/fx/Grain";
import { Nav } from "../components/layout/Nav";
import { Footer } from "../components/layout/Footer";
import { PageTransition } from "../components/layout/PageTransition";
import { ScrollProgress } from "../components/layout/ScrollProgress";
import { WhatsAppButton } from "../components/layout/WhatsAppButton";
import { ScrollButtons } from "../components/layout/ScrollButtons";
import { CookieBanner } from "../components/layout/CookieBanner";
import { Analytics } from "../components/layout/Analytics";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Synchronise Lenis avec le ticker GSAP et ScrollTrigger. */
function LenisGsapBridge() {
  const lenis = useLenis(() => ScrollTrigger.update());
  useEffect(() => {
    if (!lenis) return;
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [lenis]);
  return null;
}

/** Layout persistant : menu, foudre, rideau, pied de page restent montés entre les pages. */
export default function RootLayout() {
  const reduced = useReducedMotion();
  const lenisOptions = useMemo<LenisOptions>(
    () => ({ autoRaf: false, smoothWheel: !reduced, lerp: 0.1, wheelMultiplier: 1 }),
    [reduced],
  );

  // Les animations d'entrée ont posé leurs états initiaux : on peut lever le masque pré-hydratation.
  useIsoLayoutEffect(() => {
    document.documentElement.classList.remove("js-pending");
    document.documentElement.classList.add("js-ready");
  }, []);

  return (
    <ReactLenis root options={lenisOptions}>
      <LenisGsapBridge />
      <StormProvider>
        <TransitionProvider>
          <a href="#contenu" className="skip-link" data-native>
            {UI.skip}
          </a>
          <BtpRain />
          <ScrollProgress />
          <Nav />
          <main id="contenu" tabIndex={-1}>
            <Outlet />
          </main>
          <Footer />
          <ScrollButtons />
          <WhatsAppButton />
          <LightningCanvas />
          <MetierFxCanvas />
          <CursorHalo />
          <Grain />
          <PageTransition />
          <CookieBanner />
          <Analytics />
        </TransitionProvider>
      </StormProvider>
    </ReactLenis>
  );
}
