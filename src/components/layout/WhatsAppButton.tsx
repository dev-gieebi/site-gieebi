import { SITE, UI } from "../../data/site";
import { WhatsApp } from "../ui/Icons";

export function WhatsAppButton() {
  return (
    <a
      className="whatsapp"
      href={SITE.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={UI.whatsapp}
    >
      <WhatsApp width={28} height={28} />
      <span className="whatsapp__dot" aria-hidden="true" />
    </a>
  );
}
