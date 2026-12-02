import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` dans le HTML rendu côté serveur, `true` une fois React actif dans le navigateur.
 * Sert à désactiver un bouton d'envoi tant que le formulaire n'est pas géré par JavaScript
 * (sinon le navigateur l'envoie lui-même en GET et les données apparaissent dans l'URL).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
