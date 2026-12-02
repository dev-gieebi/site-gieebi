/**
 * Génère les visuels provisoires (illustrations « plan technique »,
 * logos partenaires) dans public/images. À remplacer par les vrais fichiers.
 * Usage : node scripts/generate-visuals.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const out = (rel, svg) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, svg.replace(/\s+\n/g, "\n"));
  console.log("✓", rel);
};

const BLUE = "#1F3792";
const RED = "#D2393A";
const WATER = "#4FB3FF";

/* ---------- Cadre « plan technique » ---------- */
function plate(w, h, inner, accent = "") {
  const c = 34;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A47B0"/><stop offset=".55" stop-color="${BLUE}"/><stop offset="1" stop-color="#13235F"/></linearGradient>
    <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0v40" fill="none" stroke="#fff" stroke-opacity=".07"/></pattern>
    <pattern id="G" width="200" height="200" patternUnits="userSpaceOnUse"><path d="M200 0H0v200" fill="none" stroke="#fff" stroke-opacity=".1"/></pattern>
    <radialGradient id="glow" cx=".7" cy=".25" r=".7"><stop offset="0" stop-color="#7FA3FF" stop-opacity=".35"/><stop offset="1" stop-color="#7FA3FF" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#G)"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>
  ${accent}
  <g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5">
    <path d="M${c} ${c + 40}V${c}h40"/><path d="M${w - c - 40} ${c}h40v40"/>
    <path d="M${c} ${h - c - 40}v40h40"/><path d="M${w - c - 40} ${h - c}h40v-40"/>
  </g>
  <circle cx="${w - c - 14}" cy="${h - c - 14}" r="7" fill="${RED}"/>
</svg>`;
}
const line = (x1, y1, x2, y2, extra = "") => `<path d="M${x1} ${y1}L${x2} ${y2}" ${extra}/>`;
const range = (a, b, s) => {
  const r = [];
  for (let v = a; s > 0 ? v <= b : v >= b; v += s) r.push(v);
  return r;
};
const bolt = (x, y, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M14 0 0 22h10l-5 18 20-26H14l8-14z" fill="${RED}"/>`;

/* Génie civil 1 : ossature béton + grue */
{
  const w = 1600,
    h = 1000,
    g = 840;
  let s = line(80, g, 1520, g, 'stroke-width="4"');
  const floors = [g, 720, 600, 480, 360];
  const cols = [300, 440, 580, 720, 860, 1000];
  floors.forEach((y) => (s += line(280, y, 1020, y, 'stroke-width="6"')));
  cols.forEach((x) => (s += line(x, 360, x, g)));
  s += `<path d="M300 360h140v-60h-140z" stroke-dasharray="10 10" stroke-opacity=".6"/>`;
  // grue
  const mx = 1220;
  s += line(mx - 22, g, mx - 22, 170) + line(mx + 22, g, mx + 22, 170);
  range(g, 210, -44).forEach(
    (y, i) => (s += line(mx - 22, y, mx + 22, y - 44, i % 2 ? 'stroke-opacity=".6"' : "")),
  );
  s += line(900, 170, 1530, 170, 'stroke-width="4"') + line(900, 200, 1530, 200);
  range(900, 1500, 40).forEach((x) => (s += line(x, 200, x + 40, 170, 'stroke-opacity=".6"')));
  s +=
    line(mx, 170, mx, 110) +
    line(mx, 110, 960, 170, 'stroke-opacity=".7"') +
    line(mx, 110, 1460, 170, 'stroke-opacity=".7"');
  s += line(1420, 200, 1420, 470, 'stroke-dasharray="4 8"');
  s += `<rect x="1385" y="470" width="70" height="46" fill="${RED}" stroke="none" rx="4"/>`;
  s += `<rect x="930" y="200" width="70" height="60" fill="#fff" fill-opacity=".15"/>`;
  out("images/realisations/genie-civil-1.svg", plate(w, h, s));
}

/* Hydraulique 1 : château d'eau */
{
  const w = 800,
    h = 1000;
  let s = line(60, 880, 740, 880, 'stroke-width="4"');
  s += `<path d="M220 250h360v170H220z"/><ellipse cx="400" cy="250" rx="180" ry="36"/><path d="M220 420 330 500h140l110-80"/>`;
  s +=
    line(250, 500, 200, 880) + line(550, 500, 600, 880) + line(330, 500, 320, 880) + line(470, 500, 480, 880);
  [600, 720].forEach((y) => {
    const t = (y - 500) / 380;
    s += line(250 - 50 * t, y, 550 + 50 * t, y, 'stroke-opacity=".7"');
  });
  s += line(250, 500, 600, 880, 'stroke-opacity=".4"') + line(550, 500, 200, 880, 'stroke-opacity=".4"');
  s += line(400, 500, 400, 880, 'stroke-width="8"') + line(400, 880, 720, 880, 'stroke-width="8"');
  s += `<path d="M400 160v54M380 180l20-20 20 20" stroke-opacity=".7"/>`;
  const acc = `<path d="M232 340q42-16 84 0t84 0 84 0 84 0" fill="none" stroke="${WATER}" stroke-width="4"/>
  <path d="M660 860c0-14 10-22 10-30 0 8 10 16 10 30a10 10 0 0 1-20 0z" fill="${WATER}"/>`;
  out("images/realisations/hydraulique-1.svg", plate(w, h, s, acc));
}

/* Électricité 1 : pylône haute tension */
{
  const w = 800,
    h = 1000;
  let s = line(40, 900, 760, 900, 'stroke-width="4"');
  s +=
    line(250, 900, 360, 320) + line(550, 900, 440, 320) + line(360, 320, 400, 130) + line(440, 320, 400, 130);
  range(900, 360, -90).forEach((y) => {
    const t = (900 - y) / 580;
    const xl = 250 + 110 * t,
      xr = 550 - 110 * t;
    const t2 = (900 - (y - 90)) / 580;
    s +=
      line(xl, y, 550 - 110 * t2, y - 90, 'stroke-opacity=".6"') +
      line(xr, y, 250 + 110 * t2, y - 90, 'stroke-opacity=".6"') +
      line(xl, y, xr, y);
  });
  s += line(150, 320, 650, 320, 'stroke-width="5"') + line(210, 230, 590, 230, 'stroke-width="5"');
  [150, 650, 210, 590].forEach((x, i) => (s += line(x, i < 2 ? 320 : 230, x, (i < 2 ? 320 : 230) + 40)));
  s += `<path d="M0 380Q75 430 150 360M650 360Q725 430 800 380M0 290Q105 330 210 270M590 270Q695 330 800 290" stroke-opacity=".8" stroke-width="2.5"/>`;
  out("images/realisations/electricite-1.svg", plate(w, h, s, bolt(600, 600, 3)));
}

/* Électricité 2 : poste de transformation */
{
  const w = 800,
    h = 1000;
  let s = line(40, 860, 760, 860, 'stroke-width="4"');
  s += `<rect x="220" y="540" width="360" height="280" rx="10"/>`;
  range(250, 550, 30).forEach((x) => (s += line(x, 580, x, 790, 'stroke-opacity=".55"')));
  [300, 400, 500].forEach(
    (x) =>
      (s += `<path d="M${x - 16} 540v-70h32v70M${x - 22} 490h44M${x - 22} 510h44"/>` + line(x, 470, x, 300)),
  );
  s += `<path d="M180 860V260h440v600" stroke-opacity=".8"/>` + line(180, 300, 620, 300, 'stroke-width="5"');
  s += `<path d="M90 860V760h620v100" stroke-dasharray="2 16" stroke-width="4"/>`;
  range(110, 700, 40).forEach((x) => (s += line(x, 770, x, 860, 'stroke-opacity=".35"')));
  out("images/realisations/electricite-2.svg", plate(w, h, s, bolt(375, 620, 2.2)));
}

/* Hydraulique 2 : forage */
{
  const w = 800,
    h = 1000;
  let s = line(40, 640, 760, 640, 'stroke-width="4"');
  s += line(240, 640, 400, 160) + line(560, 640, 400, 160);
  [320, 430, 540].forEach((y) => {
    const t = (640 - y) / 480;
    s += line(240 + 160 * t, y, 560 - 160 * t, y);
  });
  s += line(400, 160, 400, 900, 'stroke-width="6"');
  s +=
    `<rect x="560" y="560" width="140" height="80" rx="8"/><circle cx="600" cy="600" r="18"/>` +
    line(560, 600, 400, 600);
  s += `<path d="M60 700h680M60 760h680" stroke-opacity=".25" stroke-dasharray="14 12"/>`;
  const acc = `<path d="M60 840q40-18 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0" fill="none" stroke="${WATER}" stroke-width="4"/>
  <path d="M60 880q40-18 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0" fill="none" stroke="${WATER}" stroke-width="3" opacity=".6"/>`;
  out("images/realisations/hydraulique-2.svg", plate(w, h, s, acc));
}

/* Génie civil 2 : immeuble + échafaudage */
{
  const w = 1600,
    h = 1000;
  let s = line(80, 880, 1520, 880, 'stroke-width="4"');
  s += `<rect x="380" y="200" width="760" height="680"/>`;
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++)
      s += `<rect x="${420 + c * 100}" y="${240 + r * 100}" width="60" height="64" stroke-width="2.4"${(r + c) % 5 === 0 ? ' fill="#fff" fill-opacity=".14"' : ""}/>`;
  s += `<rect x="700" y="790" width="120" height="90"/>`;
  [1180, 1280, 1380].forEach((x) => (s += line(x, 880, x, 180)));
  range(880, 200, -110).forEach((y) => (s += line(1150, y, 1410, y, 'stroke-width="5"')));
  range(880, 290, -110).forEach(
    (y) =>
      (s +=
        line(1180, y, 1280, y - 110, 'stroke-opacity=".5"') +
        line(1280, y, 1380, y - 110, 'stroke-opacity=".5"')),
  );
  out(
    "images/realisations/genie-civil-2.svg",
    plate(w, h, s, `<rect x="1150" y="166" width="260" height="14" fill="${RED}"/>`),
  );
}

/* Électricité 3 : champ solaire */
{
  const w = 1600,
    h = 1000;
  let s = line(60, 860, 1540, 860, 'stroke-width="4"');
  const panel = (x, y, pw, ph, sk) => {
    let p = `<path d="M${x} ${y}h${pw}l${sk} ${-ph}h${-pw}z"/>`;
    for (let i = 1; i < 4; i++)
      p += line(x + (pw * i) / 4, y, x + (pw * i) / 4 + sk, y - ph, 'stroke-opacity=".55" stroke-width="2"');
    p += line(x + sk / 2, y - ph / 2, x + pw + sk / 2, y - ph / 2, 'stroke-opacity=".55" stroke-width="2"');
    p += line(x + 40, y, x + 40, y + 50) + line(x + pw - 40, y, x + pw - 40, y + 50);
    return p;
  };
  [
    [160, 820, 300, 130, 90],
    [520, 820, 300, 130, 90],
    [880, 820, 300, 130, 90],
    [1240, 820, 240, 130, 90],
    [260, 600, 250, 100, 70],
    [570, 600, 250, 100, 70],
    [880, 600, 250, 100, 70],
    [1190, 600, 220, 100, 70],
  ].forEach((a) => (s += panel(...a)));
  s += `<circle cx="1330" cy="240" r="70"/>`;
  range(0, 330, 30).forEach((a) => {
    const r = (a * Math.PI) / 180;
    s += line(
      1330 + Math.cos(r) * 95,
      240 + Math.sin(r) * 95,
      1330 + Math.cos(r) * 125,
      240 + Math.sin(r) * 125,
      'stroke-opacity=".7"',
    );
  });
  out(
    "images/realisations/electricite-3.svg",
    plate(w, h, s, `<circle cx="1330" cy="240" r="40" fill="${RED}"/>`),
  );
}

/* Hydraulique 3 : assainissement */
{
  const w = 800,
    h = 1000;
  let s = line(40, 420, 220, 420, 'stroke-width="4"') + line(580, 420, 760, 420, 'stroke-width="4"');
  s += `<path d="M220 420 260 860h280l40-440" stroke-dasharray="14 10"/>`;
  s += `<rect x="150" y="640" width="500" height="150" rx="75"/><ellipse cx="150" cy="715" rx="36" ry="75"/><ellipse cx="650" cy="715" rx="36" ry="75" stroke-opacity=".5"/>`;
  s += line(290, 640, 290, 790, 'stroke-opacity=".5"') + line(510, 640, 510, 790, 'stroke-opacity=".5"');
  s += `<ellipse cx="400" cy="300" rx="110" ry="30"/><path d="M290 300v120M510 300v120"/>`;
  range(300, 500, 40).forEach(
    (x) => (s += line(x, 300, x + 20, 330, 'stroke-opacity=".4" stroke-width="2"')),
  );
  const acc = `<path d="M200 715h90M330 715h90M460 715h90" stroke="${WATER}" stroke-width="5" stroke-linecap="round"/><path d="M560 700l24 15-24 15" fill="none" stroke="${WATER}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  out("images/realisations/hydraulique-3.svg", plate(w, h, s, acc));
}

/* Génie civil 3 : façade d'hôtel */
{
  const w = 800,
    h = 1000;
  let s = line(40, 900, 760, 900, 'stroke-width="4"');
  s += `<rect x="220" y="150" width="360" height="750"/>`;
  range(230, 830, 60).forEach(
    (y) =>
      (s +=
        line(220, y, 580, y, 'stroke-width="2.4"') +
        line(240, y + 30, 560, y + 30, 'stroke-opacity=".45" stroke-width="2"')),
  );
  [300, 400, 500].forEach((x) => (s += line(x, 150, x, 830, 'stroke-opacity=".35" stroke-width="2"')));
  s += `<path d="M330 900v-70h140v70"/><path d="M190 830h420"/>`;
  s += `<rect x="290" y="90" width="220" height="40" rx="6"/>`;
  out(
    "images/realisations/genie-civil-3.svg",
    plate(w, h, s, `<rect x="300" y="100" width="200" height="20" rx="4" fill="${RED}"/>`),
  );
}

/* ---------- RSE ---------- */
{
  const w = 800,
    h = 600;
  let s = line(40, 500, 760, 500, 'stroke-width="4"');
  s += `<path d="M400 500V300M400 380l-60-50M400 350l50-45"/>`;
  s += `<circle cx="400" cy="230" r="110"/><circle cx="320" cy="270" r="70" stroke-opacity=".6"/><circle cx="485" cy="265" r="75" stroke-opacity=".6"/>`;
  s += `<path d="M150 500c0-40 20-70 50-80-10 30 0 60-10 80M640 500c0-50 30-80 60-90-15 40 0 70-15 90"/>`;
  out("images/rse/environnement.svg", plate(w, h, s, `<circle cx="660" cy="130" r="36" fill="${RED}"/>`));
}
{
  const w = 800,
    h = 600;
  const person = (x, y, sc = 1) =>
    `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="0" cy="0" r="34"/><path d="M-44 -6a44 40 0 0 1 88 0z" fill="#fff" fill-opacity=".2"/><path d="M-70 200c0-90 30-140 70-140s70 50 70 140"/></g>`;
  let s = line(40, 520, 760, 520, 'stroke-width="4"');
  s += person(280, 230) + person(500, 260, 0.85);
  s += `<rect x="560" y="430" width="150" height="90" rx="8"/><path d="M600 430v-24h70v24M560 465h150"/>`;
  out("images/rse/jeunes.svg", plate(w, h, s, `<path d="M236 222a44 40 0 0 1 88 0z" fill="${RED}"/>`));
}
{
  const w = 800,
    h = 600;
  let s = line(40, 520, 760, 520, 'stroke-width="4"');
  s += `<rect x="300" y="120" width="400" height="280" rx="6"/>`;
  s += `<path d="M350 340h120v-120h100v120h80" stroke-opacity=".7" stroke-width="2.4"/><path d="M350 360h300" stroke-dasharray="6 8" stroke-opacity=".6" stroke-width="2"/>`;
  s += `<circle cx="180" cy="260" r="34"/><path d="M110 520c0-90 30-140 70-140s70 50 70 140M230 420l80-60"/>`;
  out("images/rse/ita.svg", plate(w, h, s, `<path d="M136 254a44 40 0 0 1 88 0z" fill="${RED}"/>`));
}

/* ---------- Logos partenaires (provisoires, sans texte) ---------- */
const marks = [
  `<circle cx="72" cy="72" r="40" fill="none" stroke="${BLUE}" stroke-width="10"/><rect x="132" y="50" width="170" height="16" rx="8" fill="${BLUE}"/><rect x="132" y="80" width="120" height="14" rx="7" fill="${RED}"/>`,
  `<path d="M72 30l38 22v42l-38 22-38-22V52z" fill="${BLUE}"/><rect x="132" y="56" width="180" height="32" rx="6" fill="none" stroke="${BLUE}" stroke-width="8"/>`,
  `<path d="M40 110 80 34l40 76z" fill="${RED}"/><path d="M80 110l40-76 40 76z" fill="${BLUE}" opacity=".85"/><rect x="182" y="62" width="130" height="20" rx="10" fill="${BLUE}"/>`,
  `<rect x="36" y="36" width="72" height="72" rx="18" fill="${BLUE}"/><path d="M60 72h24M72 60v24" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect x="130" y="48" width="160" height="14" rx="7" fill="${BLUE}"/><rect x="130" y="76" width="190" height="14" rx="7" fill="${BLUE}" opacity=".5"/>`,
  `<path d="M36 100c20-60 60-60 80 0" fill="none" stroke="${BLUE}" stroke-width="12" stroke-linecap="round"/><circle cx="76" cy="58" r="12" fill="${RED}"/><rect x="140" y="62" width="170" height="20" rx="4" fill="${BLUE}"/>`,
  `<circle cx="60" cy="72" r="26" fill="${BLUE}"/><circle cx="96" cy="72" r="26" fill="${RED}" opacity=".85"/><rect x="146" y="54" width="150" height="36" rx="18" fill="none" stroke="${BLUE}" stroke-width="8"/>`,
];
marks.forEach((m, i) =>
  out(
    `images/partenaires/partenaire-${i + 1}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 144" width="360" height="144">${m}</svg>`,
  ),
);
