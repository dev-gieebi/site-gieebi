import variants from "../data/image-variants.json";

const HAS_800 = new Set<string>(variants);

/**
 * Attributs srcset / sizes d'une photo : les mobiles reçoivent la variante 800 px (-800.webp)
 * générée par `npm run images`, les grands écrans l'original. Sans variante : rien n'est ajouté.
 */
export function responsiveImg(src: string, sizes: string): { srcSet?: string; sizes?: string } {
  if (!HAS_800.has(src)) return {};
  return { srcSet: `${src.replace(/\.webp$/, "-800.webp")} 800w, ${src} 1600w`, sizes };
}
