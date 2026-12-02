import { useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { NAV, SITE, UI } from "../../data/site";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";
import { BrandName } from "../ui/Brand";
import { Menu } from "../ui/Icons";
import { MobileMenu } from "./MobileMenu";
import "./Nav.css";

/** Menu flottant en pilule, fixé en haut : logo à gauche, liens au centre. */
export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(
    () => {
      // Menu toujours visible (fixe) : il devient simplement plus opaque une fois la page défilée.
      const nav = navRef.current;
      if (!nav) return;
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => nav.classList.toggle("is-scrolled", self.scroll() > 24),
        onRefresh: (self) => nav.classList.toggle("is-scrolled", self.scroll() > 24),
      });
      return () => st.kill();
    },
    { scope: navRef },
  );

  // Indicateur qui glisse sous le lien survolé.
  const moveIndicator = (el: HTMLElement | null) => {
    const ind = indicatorRef.current;
    if (!ind) return;
    if (!el) {
      gsap.to(ind, { autoAlpha: 0, duration: 0.3 });
      return;
    }
    gsap.to(ind, {
      x: el.offsetLeft + el.offsetWidth * 0.2,
      width: el.offsetWidth * 0.6,
      autoAlpha: 1,
      duration: 0.45,
      ease: "expo.out",
    });
  };

  return (
    <>
      <header ref={navRef} className="nav" data-open={open || undefined}>
        {/* Nom accessible = texte visible (« G.I.E.E.B.I GABON ») + précision masquée (WCAG 2.5.3). */}
        <Link to="/" className="nav__brand">
          <img src={SITE.logo} alt="" width={107} height={104} className="nav__logo" />
          <span className="nav__name">
            <BrandName />
            <span className="nav__country">GABON</span>
            <span className="sr-only"> — accueil</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="nav__menu">
          <ul ref={listRef} className="nav__list" onPointerLeave={() => moveIndicator(null)}>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  prefetch="intent"
                  className={({ isActive }) => `nav__link${isActive ? " is-active" : ""}`}
                  onPointerEnter={(e) => moveIndicator(e.currentTarget)}
                  onFocus={(e) => moveIndicator(e.currentTarget)}
                  onBlur={() => moveIndicator(null)}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <span ref={indicatorRef} className="nav__indicator" aria-hidden="true" />
        </nav>

        <button
          ref={burgerRef}
          type="button"
          className="nav__burger"
          aria-label={UI.menuOpen}
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen(true)}
          data-no-strike
        >
          <Menu />
        </button>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} originRef={burgerRef} />
    </>
  );
}
