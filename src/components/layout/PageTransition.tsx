import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLenis } from "lenis/react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "../../lib/gsap";
import { useTransitionApi } from "../../lib/transition";
import { SITE } from "../../data/site";
import "./PageTransition.css";

const normalize = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

/**
 * Rideau bleu entre les pages : intercepte les clics sur les liens internes (phase de capture),
 * couvre l'écran, change de route sans rechargement, remet en haut, puis libère l'entrée de la page.
 */
export function PageTransition() {
  const curtainRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const transition = useTransitionApi();
  const busy = useRef(false);
  const pendingHash = useRef("");
  const lastPath = useRef(normalize(location.pathname));

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const scrollToHash = useCallback((hash: string, delay = 0) => {
    if (!hash) return;
    window.setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      const l = lenisRef.current;
      if (l && !prefersReducedMotion()) l.scrollTo(el, { offset: -90, duration: 1.4 });
      else el.scrollIntoView({ block: "start" });
    }, delay);
  }, []);

  const go = useCallback(
    (pathname: string, hash: string, delayMs = 0) => {
      const target = pathname + hash;
      if (normalize(pathname) === normalize(window.location.pathname)) {
        if (hash) {
          void navigate(target, { replace: true, preventScrollReset: true });
          scrollToHash(hash);
        } else {
          const l = lenisRef.current;
          if (l && !prefersReducedMotion()) l.scrollTo(0, { duration: 1.2 });
          else window.scrollTo({ top: 0 });
        }
        return;
      }
      if (busy.current) return;
      pendingHash.current = hash;

      if (prefersReducedMotion() || !curtainRef.current) {
        void navigate(target);
        return;
      }
      busy.current = true;
      transition.setPhase("leaving");
      // Un lien peut retarder le rideau (data-transition-delay) pour laisser jouer un effet.
      gsap
        .timeline({ delay: delayMs / 1000 })
        .set(curtainRef.current, { visibility: "visible" })
        .fromTo(curtainRef.current, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "expo.inOut" })
        .fromTo(
          logoRef.current,
          { autoAlpha: 0, scale: 0.4, y: 40 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(2.4)" },
          "-=0.3",
        )
        .add(() => {
          void navigate(target);
        });
    },
    [navigate, scrollToHash, transition],
  );

  // Interception globale des liens internes.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target instanceof Element)) return;
      const a = e.target.closest("a");
      if (!a || !a.href) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-native"))
        return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      e.preventDefault();
      go(url.pathname, url.hash, Number(a.dataset.transitionDelay ?? 0) || 0);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [go]);

  // Premier chargement : on attend les polices, puis ancre éventuelle.
  useEffect(() => {
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      if (transition.getPhase() === "initial") transition.setPhase("idle");
      ScrollTrigger.refresh();
      if (window.location.hash) scrollToHash(window.location.hash, 900);
    });
    return () => {
      cancelled = true;
    };
  }, [scrollToHash, transition]);

  // Nouvelle route montée (sous le rideau, ou via précédent/suivant).
  useEffect(() => {
    const path = normalize(location.pathname);
    if (path === lastPath.current) return;
    lastPath.current = path;

    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
    const hash = pendingHash.current || location.hash;
    pendingHash.current = "";

    if (transition.getPhase() !== "leaving") {
      transition.setPhase("idle");
      transition.flush();
      scrollToHash(hash, 700);
      return;
    }
    transition.setPhase("entering");
    gsap
      .timeline({
        onComplete: () => {
          busy.current = false;
          gsap.set(curtainRef.current, { visibility: "hidden" });
        },
      })
      .to(logoRef.current, { autoAlpha: 0, scale: 0.85, y: -30, duration: 0.35, ease: "power2.in" }, 0.05)
      .to(curtainRef.current, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 0.15)
      .add(() => {
        transition.setPhase("idle");
        transition.flush();
        scrollToHash(hash, 900);
      }, 0.45);
  }, [location.pathname, location.hash, scrollToHash, transition]);

  return (
    <div ref={curtainRef} className="curtain" aria-hidden="true">
      <img ref={logoRef} className="curtain__logo" src={SITE.logo} alt="" width={107} height={104} />
      <span className="curtain__name">
        G<i>.</i>I<i>.</i>E<i>.</i>E<i>.</i>B<i>.</i>I
      </span>
    </div>
  );
}
