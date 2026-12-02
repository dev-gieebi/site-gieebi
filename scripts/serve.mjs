/**
 * Prévisualisation du build statique, avec les mêmes règles que Netlify / Vercel / Apache :
 * /services → services/index.html, route inconnue → 404/index.html (statut 404).
 * Usage : npm run preview  (après npm run build)
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = fileURLToPath(new URL("../build/client/", import.meta.url));
const PORT = Number(process.env.PORT ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  for (const candidate of [clean, join(clean, "index.html")]) {
    const p = join(ROOT, candidate);
    if (!p.startsWith(ROOT)) return null;
    try {
      if ((await stat(p)).isFile()) return p;
    } catch {
      /* suivant */
    }
  }
  return null;
}

createServer(async (req, res) => {
  const path = new URL(req.url ?? "/", "http://x").pathname;
  let file = await resolveFile(path);
  let status = 200;
  if (!file) {
    file = join(ROOT, "404", "index.html");
    status = 404;
  }
  const type = TYPES[extname(file)] ?? "application/octet-stream";
  let body = await readFile(file);
  const headers = { "Content-Type": type };
  // Compression gzip des fichiers texte, comme en production (mod_deflate / Netlify / Vercel).
  if (/text|javascript|json|svg|xml/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "")) {
    body = gzipSync(body);
    headers["Content-Encoding"] = "gzip";
    headers.Vary = "Accept-Encoding";
  }
  res.writeHead(status, headers);
  res.end(body);
}).listen(PORT, () => console.log(`Prévisualisation : http://localhost:${PORT}`));
