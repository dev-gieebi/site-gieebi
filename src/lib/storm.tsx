import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";
import type { MetierId, StormMode } from "../data/types";
import type { ArcOptions, LightningEngine, StrikeOptions } from "./lightning";
import type { MetierFxEngine } from "./metierFx";

export interface ElementStrikeOptions extends StrikeOptions {
  /** Point visé dans l'élément : centre ou haut. */
  anchor?: "center" | "top";
}

export interface StormApi {
  strike(x: number, y: number, opts?: StrikeOptions): void;
  arc(x1: number, y1: number, x2: number, y2: number, opts?: ArcOptions): void;
  /** Frappe un élément du DOM (s'il est visible à l'écran). */
  strikeElement(el: Element | null, opts?: ElementStrikeOptions): void;
  setMode(mode: StormMode): void;
  /** Effet plein écran du métier : vague (eau), courant (elec), briques (gc). */
  playMetier(id: MetierId, cooldown?: number): void;
  /** Réservé à <LightningCanvas>. */
  register(engine: LightningEngine | null): void;
  /** Réservé à <MetierFxCanvas>. */
  registerFx(engine: MetierFxEngine | null): void;
}

const noop = () => {};
const StormContext = createContext<StormApi>({
  strike: noop,
  arc: noop,
  strikeElement: noop,
  setMode: noop,
  playMetier: noop,
  register: noop,
  registerFx: noop,
});

export function StormProvider({ children }: { children: ReactNode }) {
  const engineRef = useRef<LightningEngine | null>(null);
  const modeRef = useRef<StormMode>("base");
  const fxRef = useRef<MetierFxEngine | null>(null);

  const api = useMemo<StormApi>(
    () => ({
      strike: (x, y, opts) => engineRef.current?.strike(x, y, opts),
      arc: (x1, y1, x2, y2, opts) => engineRef.current?.arc(x1, y1, x2, y2, opts),
      strikeElement: (el, opts = {}) => {
        if (!el || !engineRef.current) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight || r.width === 0) return;
        const y = opts.anchor === "top" ? r.top + 2 : r.top + r.height / 2;
        engineRef.current.strike(r.left + r.width / 2, y, opts);
      },
      setMode: (mode) => {
        modeRef.current = mode;
        engineRef.current?.setMode(mode);
      },
      playMetier: (id, cooldown) => fxRef.current?.play(id, cooldown),
      register: (engine) => {
        engineRef.current = engine;
        engine?.setMode(modeRef.current);
      },
      registerFx: (engine) => {
        fxRef.current = engine;
      },
    }),
    [],
  );

  return <StormContext.Provider value={api}>{children}</StormContext.Provider>;
}

export function useStorm(): StormApi {
  return useContext(StormContext);
}
