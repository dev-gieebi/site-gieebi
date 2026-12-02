import type { ReactNode } from "react";
import { Link } from "react-router";
import { Magnetic } from "../fx/Magnetic";
import { ArrowRight, ArrowUpRight } from "./Icons";

interface Props {
  children: ReactNode;
  /** Lien interne (React Router). */
  to?: string;
  /** Lien externe ou tel:/mailto:. */
  href?: string;
  variant?: "red" | "outline" | "white" | "ghost-white";
  icon?: "up-right" | "right" | "none" | ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  magnetic?: boolean;
}

/** Bouton magnétique avec reflet lumineux au survol. */
export function Button({
  children,
  to,
  href,
  variant = "red",
  icon = "none",
  type = "button",
  disabled,
  className = "",
  magnetic = true,
}: Props) {
  const cls = `btn btn--${variant} ${className}`;
  const iconNode =
    icon === "up-right" ? (
      <ArrowUpRight className="btn__icon" />
    ) : icon === "right" ? (
      <ArrowRight className="btn__icon" />
    ) : icon === "none" ? null : (
      icon
    );
  const inner = (
    <>
      <span className="btn__label">{children}</span>
      {iconNode}
    </>
  );

  let el: ReactNode;
  if (to) {
    el = (
      <Link to={to} className={cls} prefetch="intent">
        {inner}
      </Link>
    );
  } else if (href) {
    const external = href.startsWith("http");
    el = (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {inner}
      </a>
    );
  } else {
    el = (
      <button type={type} className={cls} disabled={disabled}>
        {inner}
      </button>
    );
  }
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
