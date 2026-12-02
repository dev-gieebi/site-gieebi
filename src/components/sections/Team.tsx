import { useRef } from "react";
import { initials, TEAM, TEAM_HEAD } from "../../data/team";
import { gsap, MQ, useGSAP } from "../../lib/gsap";
import { TiltCard } from "../fx/TiltCard";
import { SectionHead } from "../ui/SectionHead";
import "./sections.css";

/**
 * Grille de l'équipe : portraits compacts (ou monogramme), carte du Directeur Général pleine largeur.
 * Au survol, la personne « sort du cadre » : la photo grandit depuis le bas et une copie détourée,
 * superposée au pixel près, laisse dépasser la tête au-dessus du cadre ; elle continue ensuite
 * de respirer, de se balancer et de suivre le curseur tant que la souris reste dessus.
 */
export function Team() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.motion} and (hover: hover) and (pointer: fine)`, () => {
        const cleanups: (() => void)[] = [];
        gsap.utils.toArray<HTMLElement>(".team__card", root.current).forEach((card) => {
          const base = card.querySelector<HTMLImageElement>(".team__photo img");
          if (!base) return;
          const cut = card.querySelector<HTMLImageElement>(".team__pop img");
          const pop = card.querySelector<HTMLElement>(".team__pop");
          // Les deux calques bougent exactement ensemble.
          const layers = cut ? [base, cut] : [base];
          const isLead = card.classList.contains("team__card--lead");

          gsap.set(layers, { transformOrigin: "50% 100%", scale: isLead ? 1.06 : 1 });
          const xTo = gsap.quickTo(layers, "x", { duration: 0.9, ease: "power3" });
          const yTo = gsap.quickTo(layers, "y", { duration: 0.9, ease: "power3" });
          const rTo = gsap.quickTo(layers, "rotation", { duration: 1.1, ease: "power3" });

          // Mouvement continu pendant le survol : respiration + léger balancement.
          const alive = gsap
            .timeline({ paused: true, repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } })
            .to(layers, { yPercent: -2.5, duration: 1.3 })
            .to(layers, { skewX: 1, duration: 0.65 }, 0)
            .to(layers, { skewX: -1, duration: 0.65 }, 0.65);

          const onEnter = () => {
            card.closest(".team__item")?.classList.add("is-popped");
            // Sortie du cadre : agrandissement depuis le bas (la tête passe au-dessus du cadre).
            gsap.to(layers, {
              scale: isLead ? 1.12 : 1.25,
              duration: 0.7,
              ease: "back.out(1.6)",
              overwrite: "auto",
            });
            if (pop) gsap.to(pop, { autoAlpha: 1, duration: 0.25 });
            gsap.to(base, { filter: "grayscale(0) contrast(1.06) saturate(1.08)", duration: 0.5 });
            alive.play();
          };
          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const dx = (e.clientX - r.left) / r.width - 0.5;
            const dy = (e.clientY - r.top) / r.height - 0.5;
            xTo(dx * -18);
            yTo(dy * -10);
            rTo(dx * 4);
          };
          const onLeave = () => {
            alive.pause();
            gsap.to(layers, {
              scale: isLead ? 1.06 : 1,
              yPercent: 0,
              skewX: 0,
              duration: 0.6,
              ease: "power3.out",
              overwrite: "auto",
              onComplete: () => card.closest(".team__item")?.classList.remove("is-popped"),
            });
            if (pop) gsap.to(pop, { autoAlpha: 0, duration: 0.35, delay: 0.25 });
            gsap.to(base, { filter: "grayscale(0.2) contrast(1.02) saturate(1)", duration: 0.5 });
            xTo(0);
            yTo(0);
            rTo(0);
          };
          card.addEventListener("pointerenter", onEnter);
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            alive.kill();
            card.removeEventListener("pointerenter", onEnter);
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          });
        });
        return () => cleanups.forEach((c) => c());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section" aria-labelledby="team-title">
      <div className="container">
        <SectionHead eyebrow={TEAM_HEAD.eyebrow} title={TEAM_HEAD.title} id="team-title" />
        <ul className="team" data-stagger>
          {TEAM.map((m) => {
            const label = m.name ? `${m.name}, ${m.role}` : m.role;
            const canPop = Boolean(m.photo && m.cutout && !m.lead);
            return (
              <li key={m.photo ?? m.name} className={m.lead ? "team__item is-lead" : "team__item"}>
                <TiltCard
                  as="article"
                  className={`card team__card${m.lead ? " team__card--lead" : ""}${m.photo ? " has-photo" : ""}${canPop ? " can-pop" : ""}`}
                >
                  {m.photo ? (
                    <span className="team__photo">
                      <img
                        src={m.photo}
                        alt={`Portrait : ${label}`}
                        width={600}
                        height={800}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                  ) : (
                    <span className="team__mono" aria-hidden="true">
                      {initials(m.name || m.role)}
                    </span>
                  )}
                  {canPop && (
                    <span className="team__pop" aria-hidden="true">
                      <img src={m.cutout} alt="" width={600} height={800} loading="lazy" decoding="async" />
                    </span>
                  )}
                  <span className="team__text">
                    {m.name ? (
                      <>
                        <h3 className="team__name">{m.name}</h3>
                        <p className="team__role">{m.role}</p>
                      </>
                    ) : (
                      <h3 className="team__name team__name--role">{m.role}</h3>
                    )}
                  </span>
                </TiltCard>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
