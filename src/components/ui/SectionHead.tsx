import type { ReactNode } from "react";
import { SplitReveal } from "../fx/SplitReveal";

interface Props {
  eyebrow: string;
  title: string;
  text?: ReactNode;
  align?: "left" | "center";
  light?: boolean;
  as?: "h2" | "h3";
  id?: string;
}

/** Sur-titre en Geist Mono + titre révélé ligne par ligne + paragraphe en fondu. */
export function SectionHead({ eyebrow, title, text, align = "left", light = false, as = "h2", id }: Props) {
  return (
    <header className={`section-head section-head--${align} ${light ? "section-head--light" : ""}`}>
      <p className="eyebrow" data-reveal>
        <span className="eyebrow__dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <SplitReveal as={as} className="section-title" id={id} dot>
        {title}
      </SplitReveal>
      {text && (
        <p className="section-text" data-reveal>
          {text}
        </p>
      )}
    </header>
  );
}
