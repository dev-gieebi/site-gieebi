import { createContext, useContext, useMemo, useRef, type ReactNode } from "react";

/**
 * initial  : premier chargement (on attend les polices)
 * leaving  : le rideau monte, l'ancienne page est encore là
 * entering : nouvelle page montée sous le rideau
 * idle     : rien en cours
 */
export type TransitionPhase = "initial" | "leaving" | "entering" | "idle";

export interface TransitionApi {
  getPhase(): TransitionPhase;
  setPhase(phase: TransitionPhase): void;
  /** Exécute `cb` quand la page peut jouer son entrée. Retourne une fonction d'annulation. */
  onEnter(cb: () => void): () => void;
  /** Libère les entrées en attente (appelé par le rideau). */
  flush(): void;
}

const TransitionContext = createContext<TransitionApi | null>(null);

export function TransitionProvider({ children }: { children: ReactNode }) {
  const phase = useRef<TransitionPhase>("initial");
  const queue = useRef(new Set<() => void>());

  const api = useMemo<TransitionApi>(
    () => ({
      getPhase: () => phase.current,
      setPhase: (p) => {
        phase.current = p;
      },
      onEnter: (cb) => {
        if (phase.current === "idle") {
          const id = requestAnimationFrame(cb);
          return () => cancelAnimationFrame(id);
        }
        if (phase.current === "initial") {
          let cancelled = false;
          const fonts =
            typeof document !== "undefined" && document.fonts ? document.fonts.ready : Promise.resolve();
          void fonts.then(() => {
            if (!cancelled) cb();
          });
          return () => {
            cancelled = true;
          };
        }
        queue.current.add(cb);
        return () => {
          queue.current.delete(cb);
        };
      },
      flush: () => {
        const cbs = [...queue.current];
        queue.current.clear();
        cbs.forEach((cb) => cb());
      },
    }),
    [],
  );

  return <TransitionContext.Provider value={api}>{children}</TransitionContext.Provider>;
}

export function useTransitionApi(): TransitionApi {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransitionApi doit être utilisé dans <TransitionProvider>");
  return ctx;
}
