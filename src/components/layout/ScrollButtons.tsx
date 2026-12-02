import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { UI } from "../../data/site";
import { prefersReducedMotion } from "../../lib/gsap";

/** Hauteur du menu fixe : les sections s'arrêtent juste dessous. */
const NAV_OFFSET = 96;

function sections(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("main .page > *, footer.footer"));
}

/** Flèches flottantes : section précédente / section suivante, avec défilement doux. */
export function ScrollButtons() {
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();

  // Masque la flèche du haut en haut de page et celle du bas en bas de page.
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      upRef.current?.toggleAttribute("data-hidden", window.scrollY < 80);
      downRef.current?.toggleAttribute("data-hidden", window.scrollY > max - 80);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const go = (target: number) => {
    const y = Math.max(0, target);
    if (lenis && !prefersReducedMotion()) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y });
  };

  const next = () => {
    const el = sections().find((s) => s.getBoundingClientRect().top > NAV_OFFSET + 8);
    go(
      el
        ? el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
        : document.documentElement.scrollHeight,
    );
  };

  const prev = () => {
    const list = sections().filter((s) => s.getBoundingClientRect().top < NAV_OFFSET - 8);
    const el = list[list.length - 1];
    go(el ? el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET : 0);
  };

  return (
    <div className="scroll-btns" data-no-strike>
      <button ref={upRef} type="button" className="scroll-btn" onClick={prev} aria-label={UI.scrollUp}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            d="M12 19V5M5 12l7-7 7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <button ref={downRef} type="button" className="scroll-btn" onClick={next} aria-label={UI.scrollDown}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            d="M12 5v14M5 12l7 7 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
