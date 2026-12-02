import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "../../lib/gsap";

type Props<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
  /** Inclinaison maximale en degrés. */
  max?: number;
  onPointerEnter?: (e: React.PointerEvent<HTMLElement>) => void;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className" | "onPointerEnter">;

/** Carte inclinable (≤ 6°) avec projecteur qui suit la souris (variables CSS --mx / --my). */
export function TiltCard<T extends ElementType = "div">({
  as,
  children,
  className = "",
  max = 6,
  ...rest
}: Props<T>) {
  const ref = useRef<HTMLElement>(null);
  const Tag: ElementType = as ?? "div";

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.tilt, () => {
        gsap.set(el, { transformPerspective: 900 });
        const rxTo = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" });
        const ryTo = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ryTo((px - 0.5) * 2 * max);
          rxTo(-(py - 0.5) * 2 * max);
          el.style.setProperty("--mx", `${px * 100}%`);
          el.style.setProperty("--my", `${py * 100}%`);
        };
        const onLeave = () => {
          rxTo(0);
          ryTo(0);
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [max] },
  );

  return (
    <Tag ref={ref} className={`tilt ${className}`} {...rest}>
      <span className="tilt__spot" aria-hidden="true" />
      {children}
    </Tag>
  );
}
