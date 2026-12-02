import { useEffect, useRef, type RefObject } from "react";
import { NavLink } from "react-router";
import { useLenis } from "lenis/react";
import { NAV, NAV_EXTRA, SITE, UI } from "../../data/site";
import { gsap, prefersReducedMotion } from "../../lib/gsap";
import { LiveClock } from "../fx/LiveClock";
import { BrandName } from "../ui/Brand";
import { Close, Phone } from "../ui/Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  originRef: RefObject<HTMLButtonElement | null>;
}

/** Menu mobile plein écran, ouvert en cercle depuis le bouton burger. */
export function MobileMenu({ open, onClose, originRef }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();
  const prevOpen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prevOpen.current === open) return;
    prevOpen.current = open;
    const btn = originRef.current?.getBoundingClientRect();
    const cx = btn ? btn.left + btn.width / 2 : window.innerWidth - 40;
    const cy = btn ? btn.top + btn.height / 2 : 40;
    const reduce = prefersReducedMotion();
    const items = el.querySelectorAll("[data-menu-item]");

    if (open) {
      lenis?.stop();
      document.documentElement.classList.add("menu-open");
      gsap.set(el, { visibility: "visible" });
      if (reduce) {
        gsap.set(el, { clipPath: "none" });
      } else {
        gsap.fromTo(
          el,
          { clipPath: `circle(0px at ${cx}px ${cy}px)` },
          { clipPath: `circle(150% at ${cx}px ${cy}px)`, duration: 0.9, ease: "expo.inOut" },
        );
        gsap.fromTo(
          items,
          { yPercent: 120, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, stagger: 0.05, duration: 0.8, delay: 0.3, ease: "expo.out" },
        );
      }
      closeRef.current?.focus();
    } else {
      lenis?.start();
      document.documentElement.classList.remove("menu-open");
      const done = () => {
        gsap.set(el, { visibility: "hidden" });
      };
      if (reduce) done();
      else
        gsap.to(el, {
          clipPath: `circle(0px at ${cx}px ${cy}px)`,
          duration: 0.6,
          ease: "expo.inOut",
          onComplete: done,
        });
      originRef.current?.focus({ preventScroll: true });
    }
  }, [open, lenis, originRef]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Piège de focus simple.
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("a, button");
        const firstEl = f[0];
        const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={ref}
      id="menu-mobile"
      className="mmenu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      data-no-strike
    >
      <div className="mmenu__top">
        <span className="mmenu__brand">
          <img src={SITE.logo} alt="" width={107} height={104} />
          <BrandName />
        </span>
        <button
          ref={closeRef}
          type="button"
          className="mmenu__close"
          aria-label={UI.menuClose}
          onClick={onClose}
        >
          <Close />
        </button>
      </div>
      <p className="mmenu__clock" data-menu-item>
        <span className="live-dot" aria-hidden="true" /> LIBREVILLE · <LiveClock />
      </p>
      <nav aria-label="Navigation mobile">
        <ul className="mmenu__list">
          {[...NAV, ...NAV_EXTRA].map((item, i) => (
            <li key={item.to} className="mmenu__item">
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `mmenu__link${isActive && !item.to.includes("#") ? " is-active" : ""}`
                }
                onClick={onClose}
                data-menu-item
              >
                <span className="mmenu__num">{String(i + 1).padStart(2, "0")}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <a href={`tel:${SITE.phones[0].tel}`} className="btn btn--red mmenu__call" data-menu-item>
        <Phone className="btn__icon" />
        <span className="btn__label">
          {UI.call} le {SITE.phones[0].display}
        </span>
      </a>
    </div>
  );
}
