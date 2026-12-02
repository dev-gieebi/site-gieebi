import { useEffect, useRef } from "react";

const fmt =
  typeof Intl !== "undefined"
    ? new Intl.DateTimeFormat("fr-FR", {
        timeZone: "Africa/Libreville",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
    : null;

/** Horloge de Libreville en direct (texte mis à jour sans re-rendu React). */
export function LiveClock({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLTimeElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fmt) return;
    const tick = () => {
      el.textContent = fmt.format(new Date());
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time ref={ref} className={`live-clock ${className}`} aria-label="Heure de Libreville">
      --:--:--
    </time>
  );
}
