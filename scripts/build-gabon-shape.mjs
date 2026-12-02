/**
 * Régénère src/data/gabon-shape.ts à partir des GeoJSON geoBoundaries (CC BY 4.0) :
 *   https://www.geoboundaries.org/api/current/gbOpen/GAB/ADM0/  et  …/ADM1/ (fichiers « simplified »)
 * Usage : node scripts/build-gabon-shape.mjs <dossier contenant gab-adm0.geojson et gab-adm1.geojson> src/data/gabon-shape.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
const [, , dir, outFile] = process.argv;
const adm0 = JSON.parse(readFileSync(`${dir}/gab-adm0.geojson`, "utf8"));
const adm1 = JSON.parse(readFileSync(`${dir}/gab-adm1.geojson`, "utf8"));

const K = 100; // px par degré
const LON0 = 8.6,
  LAT0 = 2.42;
const proj = ([lon, lat]) => [(lon - LON0) * K, (LAT0 - lat) * K];

function dp(pts, eps) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0],
    [bx, by] = pts[pts.length - 1];
  let max = 0,
    idx = 0;
  const L = Math.hypot(bx - ax, by - ay) || 1;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L;
    if (d > max) {
      max = d;
      idx = i;
    }
  }
  if (max > eps) return [...dp(pts.slice(0, idx + 1), eps).slice(0, -1), ...dp(pts.slice(idx), eps)];
  return [pts[0], pts[pts.length - 1]];
}
const ringPath = (ring, eps) => {
  const all = ring.map(proj);
  const mid = Math.floor(all.length / 2);
  const pts = [...dp(all.slice(0, mid + 1), eps).slice(0, -1), ...dp(all.slice(mid), eps)];
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + "Z";
};
const geomPath = (g, eps) => {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  // anneau extérieur seulement, en ignorant les îlots minuscules
  return polys
    .map((p) => p[0])
    .filter((r) => r.length > 6)
    .map((r) => ringPath(r, eps))
    .join("");
};

let maxX = 0,
  maxY = 0;
for (const f of adm0.features) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const p of polys)
    for (const c of p[0]) {
      const [x, y] = proj(c);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
}
const outline = adm0.features.map((f) => geomPath(f.geometry, 0.9)).join("");
const provinces = adm1.features.map((f) => ({
  name: f.properties.shapeName.trim(),
  d: geomPath(f.geometry, 1.1),
}));

const ts = `/**
 * Contour du Gabon et de ses 9 provinces, projetés en SVG (équirectangulaire, ${K} px / degré).
 * Source : geoBoundaries (gbOpen GAB ADM0/ADM1), licence CC BY 4.0 — www.geoboundaries.org
 * Fichier généré : ne pas modifier à la main.
 */
export const GABON_VIEWBOX = { w: ${Math.ceil(maxX + 10)}, h: ${Math.ceil(maxY + 10)} };

export function project(lon: number, lat: number): { x: number; y: number } {
  return { x: (lon - ${LON0}) * ${K}, y: (${LAT0} - lat) * ${K} };
}

export const GABON_OUTLINE = ${JSON.stringify(outline)};

export const GABON_PROVINCES: { name: string; d: string }[] = ${JSON.stringify(provinces, null, 2)};

/** « 0°23'N 9°27'E » à partir de degrés décimaux. */
export function formatCoords(lat: number, lon: number): string {
  const f = (v: number, pos: string, neg: string) => {
    const a = Math.abs(v);
    const d = Math.floor(a);
    const m = Math.round((a - d) * 60);
    return \`\${d}°\${String(m).padStart(2, "0")}'\${v >= 0 ? pos : neg}\`;
  };
  return \`\${f(lat, "N", "S")} \${f(lon, "E", "O")}\`;
}
`;
writeFileSync(outFile, ts);
console.log(
  "viewBox",
  Math.ceil(maxX + 10),
  Math.ceil(maxY + 10),
  "outline",
  outline.length,
  "provinces",
  provinces.map((p) => `${p.name}:${p.d.length}`).join(" "),
);
