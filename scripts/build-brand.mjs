import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const OUT = path.join(REPO, "public", "brand");
const PATTERNS = path.join(OUT, "patterns");

fs.mkdirSync(PATTERNS, { recursive: true });

for (const old of ["glaze-strata.svg", "terracotta-arch.svg", "ochre-medallion.svg"]) {
  const p = path.join(PATTERNS, old);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

const C = {
  chalk: "#EFE9DD",
  tin: "#FBF9F3",
  cobalt: "#16296B",
  indigo: "#0D1536",
  cerulean: "#2F86B5",
  turquoise: "#5BC0C4",
  sienna: "#B4472A",
  ochre: "#E0A12E",
};

const markColor = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none">
  <rect x="12" y="8" width="12" height="48" fill="${C.cobalt}"/>
  <path d="M28 32 L28 8 A24 24 0 0 1 52 32 Z" fill="${C.cerulean}"/>
  <path d="M28 36 L48 56 L28 56 Z" fill="${C.cobalt}"/>
  <circle cx="49" cy="43" r="5" fill="${C.sienna}"/>
</svg>\n`;

const markDark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none">
  <rect x="12" y="8" width="12" height="48" fill="${C.chalk}"/>
  <path d="M28 32 L28 8 A24 24 0 0 1 52 32 Z" fill="${C.turquoise}"/>
  <path d="M28 36 L48 56 L28 56 Z" fill="${C.chalk}"/>
  <circle cx="49" cy="43" r="5" fill="${C.ochre}"/>
</svg>\n`;

const markMonoLight = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none">
  <rect x="12" y="8" width="12" height="48" fill="${C.indigo}"/>
  <path d="M28 32 L28 8 A24 24 0 0 1 52 32 Z" fill="${C.indigo}"/>
  <path d="M28 36 L48 56 L28 56 Z" fill="${C.indigo}"/>
  <circle cx="49" cy="43" r="5" fill="${C.indigo}"/>
</svg>\n`;

const markMonoDark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" fill="none">
  <rect x="12" y="8" width="12" height="48" fill="${C.tin}"/>
  <path d="M28 32 L28 8 A24 24 0 0 1 52 32 Z" fill="${C.tin}"/>
  <path d="M28 36 L48 56 L28 56 Z" fill="${C.tin}"/>
  <circle cx="49" cy="43" r="5" fill="${C.tin}"/>
</svg>\n`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none">
  <rect width="64" height="64" fill="${C.cobalt}"/>
  <rect x="14" y="10" width="13" height="44" fill="${C.tin}"/>
  <path d="M31 31 L31 10 A21 21 0 0 1 52 31 Z" fill="${C.turquoise}"/>
  <path d="M31 35 L50 54 L31 54 Z" fill="${C.tin}"/>
</svg>\n`;

function lockupSvg({ dark = false } = {}) {
  const slab = dark ? C.chalk : C.cobalt;
  const bowl = dark ? C.turquoise : C.cerulean;
  const dot = dark ? C.ochre : C.sienna;
  const text = dark ? C.tin : C.cobalt;
  const bg = dark ? `<rect width="280" height="80" fill="${C.cobalt}"/>` : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 80" width="280" height="80" fill="none">
  ${bg}
  <g transform="translate(8, 8)">
    <rect x="12" y="8" width="12" height="48" fill="${slab}"/>
    <path d="M28 32 L28 8 A24 24 0 0 1 52 32 Z" fill="${bowl}"/>
    <path d="M28 36 L48 56 L28 56 Z" fill="${slab}"/>
    <circle cx="49" cy="43" r="5" fill="${dot}"/>
  </g>
  <text x="84" y="56" font-family="'Familjen Grotesk', 'Helvetica Neue', Arial, sans-serif" font-size="46" font-weight="600" letter-spacing="-1.6" fill="${text}">kiln</text>
</svg>\n`;
}

const construction = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 384" width="720" height="384" fill="none">
  <rect width="720" height="384" fill="${C.tin}"/>
  <g stroke="${C.cobalt}" stroke-opacity="0.12" stroke-width="1">
    ${Array.from({ length: 23 }, (_, i) => `<line x1="${i * 32}" y1="0" x2="${i * 32}" y2="384"/>`).join("")}
    ${Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 32}" x2="720" y2="${i * 32}"/>`).join("")}
  </g>
  <rect x="160" y="32" width="320" height="320" stroke="${C.cobalt}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 4"/>
  <rect x="192" y="64" width="256" height="256" stroke="${C.cerulean}" stroke-width="1"/>
  <g transform="translate(192, 64) scale(4)">
    <rect x="12" y="8" width="12" height="48" fill="${C.cobalt}"/>
    <path d="M28 32 L28 8 A24 24 0 0 1 52 32 Z" fill="${C.cerulean}"/>
    <path d="M28 36 L48 56 L28 56 Z" fill="${C.cobalt}"/>
    <circle cx="49" cy="43" r="5" fill="${C.sienna}"/>
  </g>
  <g stroke="${C.cobalt}" stroke-width="1">
    <line x1="400" y1="132" x2="496" y2="112"/>
    <line x1="396" y1="236" x2="496" y2="236"/>
    <line x1="340" y1="280" x2="496" y2="296"/>
    <line x1="264" y1="120" x2="112" y2="120"/>
  </g>
  <g font-family="'Martian Mono', ui-monospace, monospace" font-size="10" fill="${C.cobalt}">
    <text x="16" y="124">GATE SLAB</text>
    <text x="16" y="138" fill="${C.cerulean}">12 x 48</text>
    <text x="506" y="116">GLAZE STRATUM</text>
    <text x="506" y="130" fill="${C.cerulean}">QUARTER-DISC R=24</text>
    <text x="506" y="240">SPEC POINT</text>
    <text x="506" y="254" fill="${C.sienna}">SIENNA DOT R=5</text>
    <text x="506" y="300">WITNESS CONE</text>
    <text x="506" y="314" fill="${C.cerulean}">RIGHT TRIANGLE 20x20</text>
    <text x="16" y="366">GRID 64x64 / CLEAR SPACE 8u / 4 PRIMITIVES / MIN 16PX</text>
  </g>
</svg>\n`;

const pStrata = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" fill="none">
  <rect width="240" height="240" fill="${C.chalk}"/>
  <rect y="0" width="240" height="56" fill="${C.cobalt}"/>
  <rect y="64" width="240" height="28" fill="${C.cerulean}"/>
  <rect y="96" width="240" height="12" fill="${C.turquoise}"/>
  <rect y="168" width="240" height="4" fill="${C.sienna}"/>
  <rect y="192" width="240" height="48" fill="${C.cobalt}"/>
</svg>\n`;

const pSlipDots = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" fill="none">
  <defs>
    <pattern id="kp2dots" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="20" cy="20" r="3" fill="${C.tin}"/>
    </pattern>
  </defs>
  <rect width="240" height="240" fill="${C.cobalt}"/>
  <rect width="240" height="240" fill="url(#kp2dots)"/>
  <circle cx="140" cy="100" r="8" fill="${C.ochre}"/>
</svg>\n`;

const pWitnessCones = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" fill="none">
  <defs>
    <pattern id="kp3cones" width="60" height="80" patternUnits="userSpaceOnUse">
      <path d="M10 70 L10 20 L50 70 Z" fill="${C.cobalt}"/>
    </pattern>
  </defs>
  <rect width="240" height="240" fill="${C.chalk}"/>
  <rect width="240" height="240" fill="url(#kp3cones)"/>
  <path d="M130 150 L130 100 L170 150 Z" fill="${C.sienna}"/>
</svg>\n`;

const pQuarterTessellation = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" fill="none">
  <defs>
    <pattern id="kp4quarters" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M0 80 L0 0 A80 80 0 0 1 80 80 Z" fill="${C.cerulean}"/>
    </pattern>
  </defs>
  <rect width="240" height="240" fill="${C.tin}"/>
  <rect width="240" height="240" fill="url(#kp4quarters)"/>
  <path d="M80 160 L80 80 A80 80 0 0 1 160 160 Z" fill="${C.cobalt}"/>
  <circle cx="200" cy="40" r="6" fill="${C.ochre}"/>
</svg>\n`;

const files = {
  "kiln-mark.svg": markColor,
  "kiln-mark-dark.svg": markDark,
  "kiln-mark-mono-light.svg": markMonoLight,
  "kiln-mark-mono-dark.svg": markMonoDark,
  "kiln-lockup-light.svg": lockupSvg({ dark: false }),
  "kiln-lockup-dark.svg": lockupSvg({ dark: true }),
  "kiln-construction.svg": construction,
  "kiln-favicon.svg": favicon,
  "patterns/strata.svg": pStrata,
  "patterns/slip-dots.svg": pSlipDots,
  "patterns/witness-cones.svg": pWitnessCones,
  "patterns/quarter-tessellation.svg": pQuarterTessellation,
};

for (const [rel, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, rel), content);
}

console.log(`Built ${Object.keys(files).length} monograph SVGs into public/brand/`);
