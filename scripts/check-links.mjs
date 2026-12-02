/**
 * Audit des liens du site construit (build/client) :
 *  - liens et ressources INTERNES (href / src commençant par « / ») : chaque cible doit exister,
 *    sinon le build échoue (code de sortie 1) ;
 *  - liens EXTERNES : listés pour vérification ; avec --external, chaque URL est testée (HEAD puis GET).
 *
 * Usage : npm run check:links            (lancé automatiquement par npm run build)
 *         node scripts/check-links.mjs --external
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = fileURLToPath(new URL("../build/client/", import.meta.url));
const CHECK_EXTERNAL = process.argv.includes("--external");

async function htmlFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await htmlFiles(p)));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

async function exists(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  for (const candidate of [clean, join(clean, "index.html")]) {
    try {
      if ((await stat(join(OUT, candidate))).isFile()) return true;
    } catch {
      /* suivant */
    }
  }
  return false;
}

const broken = [];
const external = new Map();
for (const file of await htmlFiles(OUT)) {
  const page =
    "/" +
    relative(OUT, file)
      .split(sep)
      .join("/")
      .replace(/index\.html$/, "");
  const html = await readFile(file, "utf8");
  for (const [, attr, url] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (url.startsWith("//")) continue;
    if (url.startsWith("/")) {
      if (!(await exists(url))) broken.push(`${page} → ${attr}="${url}"`);
    } else if (/^https?:/.test(url)) {
      if (!external.has(url)) external.set(url, new Set());
      external.get(url).add(page);
    }
  }
}

console.log(`\nLiens internes cassés : ${broken.length}`);
for (const b of [...new Set(broken)]) console.log(`  ✗ ${b}`);

console.log(`\nLiens externes (${external.size}) :`);
for (const [url, pages] of external) {
  let status = "";
  if (CHECK_EXTERNAL) {
    try {
      let res = await fetch(url, { method: "HEAD", redirect: "follow" });
      if (res.status >= 400) res = await fetch(url, { method: "GET", redirect: "follow" });
      status = ` [${res.status}]`;
    } catch (e) {
      status = ` [injoignable : ${e.cause?.code ?? e.message}]`;
    }
  }
  console.log(`  • ${url}${status}  (${[...pages].length} page(s))`);
}

if (broken.length) process.exit(1);
