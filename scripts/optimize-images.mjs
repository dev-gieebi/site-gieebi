/**
 * Optimisation des images lourdes de public/images :
 *  - chaque .png / .jpg / .jpeg de plus de 300 Ko est converti en .webp (largeur max 1600 px) ;
 *  - l'original est DÉPLACÉ (pas supprimé) dans originals/images/… (hors du site publié),
 *    pour pouvoir le restaurer ou le réexporter.
 * Génère aussi l'image de partage public/images/og-image.jpg (1200 × 630).
 *
 * Usage : npm run images
 * Après coup, remplacer les chemins .png par .webp dans src/data (fait une fois pour toutes).
 */
import { mkdir, readdir, rename, stat } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const IMAGES = join(PUBLIC, "images");
const ORIGINALS = join(ROOT, "originals");
const MIN_BYTES = 300 * 1024;
const MAX_WIDTH = 1600;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const kb = (n) => `${Math.round(n / 1024)} Ko`;

async function optimizeImages() {
  let before = 0;
  let after = 0;
  for await (const file of walk(IMAGES)) {
    const ext = extname(file).toLowerCase();
    if (![".png", ".jpg", ".jpeg"].includes(ext) || file.endsWith("og-image.jpg")) continue;
    const { size } = await stat(file);
    if (size < MIN_BYTES) continue;
    const out = file.slice(0, -ext.length) + ".webp";
    const info = await sharp(file)
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(out);
    const backup = join(ORIGINALS, relative(PUBLIC, file));
    await mkdir(dirname(backup), { recursive: true });
    await rename(file, backup);
    before += size;
    after += info.size;
    console.log(`${relative(PUBLIC, file)}  ${kb(size)} → ${kb(info.size)} (${info.width}×${info.height})`);
  }
  if (before)
    console.log(`\nTotal : ${kb(before)} → ${kb(after)} (−${Math.round((1 - after / before) * 100)} %)`);
  else console.log("Aucune image lourde à optimiser.");
}

/** Image de partage (Facebook, WhatsApp, LinkedIn, X) aux couleurs de GIEEBI GABON. */
async function ogImage() {
  const W = 1200;
  const H = 630;
  const bg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1F3792"/>
          <stop offset="1" stop-color="#0D1638"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#g)"/>
      <rect x="0" y="${H - 14}" width="${W}" height="14" fill="#D2393A"/>
      <circle cx="${W - 120}" cy="110" r="260" fill="#ffffff" opacity="0.05"/>
      <rect x="80" y="140" width="350" height="350" rx="36" fill="#ffffff"/>
      <text x="470" y="270" font-family="Arial, Helvetica, sans-serif" font-size="92" font-weight="900" fill="#ffffff" letter-spacing="-2">GIEEBI</text>
      <text x="474" y="340" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="700" fill="#ffffff" letter-spacing="14">GABON</text>
      <text x="474" y="420" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#C8D0F0">Eau · Électricité · Génie civil</text>
      <text x="474" y="465" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#9AA6D6">Entreprise gabonaise de BTP depuis 2012</text>
    </svg>`);
  const logo = await sharp(join(PUBLIC, "logo.png"))
    .resize({ width: 290, height: 290, fit: "contain", background: "#ffffff" })
    .png()
    .toBuffer();
  await sharp(bg)
    .composite([{ input: logo, left: 110, top: 170 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(join(IMAGES, "og-image.jpg"));
  console.log("images/og-image.jpg générée (1200 × 630).");
}

/**
 * Variantes « -800.webp » (800 px de large) pour les photos des galeries : servies aux mobiles
 * via srcset (voir src/lib/images.ts). Générées une seule fois par image.
 */
async function responsiveVariants() {
  for (const dir of ["realisations", "rse"]) {
    for await (const file of walk(join(IMAGES, dir))) {
      if (!file.endsWith(".webp") || file.endsWith("-800.webp")) continue;
      const small = file.replace(/\.webp$/, "-800.webp");
      try {
        await stat(small);
        continue; // déjà générée
      } catch {
        /* à générer */
      }
      const { width } = await sharp(file).metadata();
      if (!width || width <= 900) continue;
      const info = await sharp(file).resize({ width: 800 }).webp({ quality: 74, effort: 6 }).toFile(small);
      console.log(`${relative(PUBLIC, small)}  ${kb(info.size)}`);
    }
  }
}

/** Liste des images ayant une variante 800 px, lue par src/lib/images.ts (srcset). */
async function writeVariantList() {
  const list = [];
  for await (const file of walk(IMAGES)) {
    if (file.endsWith("-800.webp"))
      list.push(
        "/" +
          relative(PUBLIC, file)
            .split("\\")
            .join("/")
            .replace(/-800\.webp$/, ".webp"),
      );
  }
  list.sort();
  const { writeFile } = await import("node:fs/promises");
  await writeFile(join(ROOT, "src", "data", "image-variants.json"), JSON.stringify(list, null, 2) + "\n");
  console.log(`src/data/image-variants.json : ${list.length} images avec variante 800 px.`);
}

await optimizeImages();
await responsiveVariants();
await writeVariantList();
await ogImage();
