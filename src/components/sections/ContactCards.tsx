import { CONTACT, SITE } from "../../data/site";
import { TiltCard } from "../fx/TiltCard";
import { ArrowUpRight, Mail, Phone, WhatsApp } from "../ui/Icons";
import "./ContactForm.css";

const ICONS = { phone: Phone, email: Mail, whatsapp: WhatsApp };

/** 3 cartes : téléphone, e-mail, siège. */
export function ContactCards() {
  return (
    <section className="section contact-cards" aria-label="Coordonnées">
      <div className="container">
        <div className="ccards" data-stagger>
          {CONTACT.cards.map((c) => {
            const Icon = ICONS[c.kind];
            return (
              <TiltCard key={c.kind} as="article" className="card ccard">
                <span className="ccard__icon">
                  <Icon width={26} height={26} />
                </span>
                <h2 className="ccard__title">{c.title}</h2>
                {c.kind === "phone" && (
                  <ul className="ccard__list">
                    {SITE.phones.map((p) => (
                      <li key={p.tel}>
                        <a href={`tel:${p.tel}`}>{p.display}</a>
                      </li>
                    ))}
                  </ul>
                )}
                {c.kind === "email" && (
                  <a className="ccard__big" href={`mailto:${SITE.email}`}>
                    {SITE.email}
                  </a>
                )}
                {c.kind === "whatsapp" && (
                  <>
                    <p className="ccard__text">{CONTACT.whatsappText}</p>
                    <a className="ccard__wa" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                      {CONTACT.whatsappCta} <ArrowUpRight width={18} height={18} />
                    </a>
                  </>
                )}
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
