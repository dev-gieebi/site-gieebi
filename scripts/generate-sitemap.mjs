/**
 * Génère build/client/sitemap.xml après le build, à partir des pages réellement pré-rendues
 * (chaque dossier contenant un index.html). Toujours synchronisé avec les routes : rien à maintenir.
 * Exclut la page 404 et toute page marquée « noindex ».
 *
 * Exécuté automatiquement par `npm run build`.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://www.gieebi.com";
const OUT = fileURLToPath(new URL("../build/client/", import.meta.url));
const PRIORITY = { "/": "1.0", "/services": "0.9", "/contact": "0.9", "/realisations": "0.8" };

async function pages(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "assets" || entry.name === "images") continue;
      found.push(...(await pages(p)));
    } else if (entry.name === "index.html") found.push(p);
  }
  return found;
}

const today = new Date().toISOString().slice(0, 10);
const urls = [];
for (const file of await pages(OUT)) {
  const rel = relative(OUT, file).split(sep).slice(0, -1).join("/");
  const path = rel ? `/${rel}` : "/";
  if (path === "/404") continue;
  const html = await readFile(file, "utf8");
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) continue;
  urls.push(path);
}
urls.sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE}${u === "/" ? "/" : u}</loc>
    <lastmod>${today}</lastmod>
    <priority>${PRIORITY[u] ?? "0.6"}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
await writeFile(join(OUT, "sitemap.xml"), xml);
console.log(`sitemap.xml : ${urls.length} pages (${urls.join(", ")})`);
