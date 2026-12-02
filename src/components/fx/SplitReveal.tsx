import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MQ, SplitText, useGSAP } from "../../lib/gsap";

interface Props {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Ajoute un point rouge final. */
  dot?: boolean;
  start?: string;
}

/** Titre révélé ligne par ligne derrière un masque, au défilement. */
export function SplitReveal({
  as: Tag = "h2",
  children,
  className = "",
  id,
  dot = false,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        let played = false;
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            if (played) return;
            return gsap.from(self.lines, {
              yPercent: 115,
              rotate: 2,
              duration: 1.1,
              stagger: 0.09,
              ease: "expo.out",
              scrollTrigger: {
                trigger: el,
                start,
                once: true,
                onEnter: () => {
                  played = true;
                },
              },
            });
          },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={`split-reveal ${className}`} id={id}>
      {children}
      {dot && (
        <span className="red-dot" aria-hidden="true">
          .
        </span>
      )}
    </Tag>
  );
}
