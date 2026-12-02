import { useRef } from "react";
import { Link } from "react-router";
import { NAV, NAV_EXTRA, SITE, SOCIALS, UI } from "../../data/site";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import { SOCIAL_ICONS } from "../ui/Icons";
import "./Footer.css";

const GIANT = ["G", ".", "I", ".", "E", ".", "E", ".", "B", ".", "I"];

/** Pied de page bleu avec nom géant en contour blanc dont les lettres montent. */
export function Footer() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".footer__giant span", {
          yPercent: 110,
          stagger: 0.05,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: {
            trigger: ".footer__giant",
            start: "top 95%",
            toggleActions: "play none none reverse",
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const socials = SOCIALS.filter((s) => s.href);

  return (
    <footer ref={ref} className="footer">
      <div className="container footer__grid">
        <div className="footer__about">
          <Link to="/" className="footer__brand" aria-label="GIEEBI GABON — accueil">
            <img src={SITE.logo} alt="" width={107} height={104} loading="lazy" decoding="async" />
            <span>
              GIEEBI <em>GABON</em>
            </span>
          </Link>
          <p>{SITE.shortPitch}</p>
        </div>

        <nav className="footer__col" aria-label="Pages du site">
          <p className="footer__title">{UI.footerPages}</p>
          <ul>
            {[...NAV, ...NAV_EXTRA].map((n) => (
              <li key={n.to}>
                <Link to={n.to}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
          <p className="footer__title">{UI.footerContact}</p>
          <ul>
            {SITE.phones.map((p) => (
              <li key={p.tel}>
                <a href={`tel:${p.tel}`}>{p.display}</a>
              </li>
            ))}
            <li>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
            <li className="footer__addr">{SITE.address}</li>
          </ul>
        </div>

        <div className="footer__col">
          <p className="footer__title">{UI.footerSocial}</p>
          <ul className="footer__socials">
            {socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.icon];
              return (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <Icon />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="footer__giant" aria-hidden="true">
        {GIANT.map((c, i) => (
          <span key={i} className={c === "." ? "is-dot" : undefined}>
            {c}
          </span>
        ))}
      </div>

      <div className="container footer__bottom">
        <p>
          © {SITE.foundingYear}–<span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
          {SITE.copyright}
        </p>
        {/*<nav className="footer__legal" aria-label="Informations légales">
          <Link to="/politique-de-confidentialite">Politique de confidentialité</Link>
          <Link to="/conditions-generales">Conditions générales</Link>
        </nav>*/}
        <p className="footer__mono">0°23'N 9°27'E · LIBREVILLE</p>
      </div>
      
    </footer>
  );
}
