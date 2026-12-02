import { useEffect } from "react";
import { useLocation } from "react-router";
import { initAnalytics, resetPageView, track, trackPageView } from "../../lib/analytics";
import { useConsent } from "../../lib/consent";

/**
 * Branche la mesure d'audience sur l'application (aucun rendu) :
 *  - pages vues à chaque changement de route ;
 *  - clics de conversion (téléphone, e-mail, WhatsApp, liens vers Contact) par délégation,
 *    sans toucher à chaque composant.
 */
export function Analytics() {
  const { pathname, hash } = useLocation();
  const analyticsOk = useConsent()?.analytics === true;

  useEffect(() => initAnalytics(), []);

  useEffect(() => {
    if (!analyticsOk) return;
    // Laisse le temps au <title> de la nouvelle page d'être appliqué.
    const id = window.setTimeout(() => {
      trackPageView(pathname);
      if (pathname === "/services") track("service_view", { service: hash.replace("#", "") || "tous" });
    }, 300);
    return () => window.clearTimeout(id);
  }, [pathname, hash, analyticsOk]);

  // Acceptation en cours de visite : la page courante est comptée.
  useEffect(() => {
    if (analyticsOk) resetPageView();
  }, [analyticsOk]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const label = (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 80);
      if (href.startsWith("tel:")) track("phone_click", { link_text: label });
      else if (href.startsWith("mailto:")) track("email_click", { link_text: label });
      else if (/wa\.me|whatsapp\.com/.test(href)) track("whatsapp_click", { link_text: label });
      else if (href.startsWith("/contact"))
        track("contact_click", { link_text: label, from: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
