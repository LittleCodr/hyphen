import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "assets");
fs.mkdirSync(outDir, { recursive: true });

function bottleSvg({ filename, title, subtitle, percent, accent, bg, shape = "dropper" }) {
  const bottleBody =
    shape === "dropper"
      ? `
      <rect x="315" y="180" width="170" height="75" rx="12" fill="#1b1b1d"/>
      <rect x="335" y="135" width="130" height="50" rx="22" fill="#2c2c30"/>
      <rect x="378" y="95" width="44" height="48" rx="18" fill="#121212"/>
      <rect x="275" y="255" width="250" height="470" rx="28" fill="url(#glassGrad)" stroke="#d4d8dd" stroke-width="2"/>
      <rect x="275" y="340" width="250" height="310" fill="#ffffff" fill-opacity="0.92"/>
    `
      : shape === "tube"
      ? `
      <path d="M275 180 L525 180 L495 620 L305 620 Z" fill="url(#tubeGrad)" stroke="#d4d8dd" stroke-width="2"/>
      <rect x="345" y="620" width="110" height="95" rx="8" fill="#18181b"/>
      <rect x="275" y="160" width="250" height="24" rx="4" fill="#e5e7eb"/>
      <rect x="295" y="250" width="210" height="270" fill="#ffffff" fill-opacity="0.92"/>
    `
      : shape === "jar"
      ? `
      <rect x="240" y="290" width="320" height="80" rx="16" fill="#18181b"/>
      <rect x="250" y="370" width="300" height="310" rx="36" fill="url(#glassGrad)" stroke="#d4d8dd" stroke-width="2"/>
      <rect x="255" y="425" width="290" height="205" fill="#ffffff" fill-opacity="0.95"/>
    `
      : shape === "mist"
      ? `
      <rect x="365" y="130" width="70" height="95" rx="10" fill="#f3f4f6" stroke="#d1d5db" stroke-width="2"/>
      <rect x="340" y="225" width="120" height="45" rx="8" fill="#18181b"/>
      <rect x="280" y="270" width="240" height="450" rx="34" fill="url(#glassGrad)" stroke="#d4d8dd" stroke-width="2"/>
      <rect x="280" y="350" width="240" height="295" fill="#ffffff" fill-opacity="0.92"/>
    `
      : `
      <rect x="335" y="180" width="130" height="100" rx="18" fill="${accent}"/>
      <rect x="325" y="280" width="150" height="410" rx="32" fill="url(#tubeGrad)" stroke="#d4d8dd" stroke-width="2"/>
      <rect x="325" y="360" width="150" height="240" fill="#ffffff" fill-opacity="0.94"/>
    `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#f7f7f7"/>
    </linearGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="35%" stop-color="#ffffff" stop-opacity="0.85"/>
      <stop offset="70%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.35"/>
    </linearGradient>
    <linearGradient id="tubeGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#eceef0"/>
      <stop offset="40%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.25"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-10%" width="140%" height="130%">
      <feDropShadow dx="0" dy="28" stdDeviation="24" flood-color="#121212" flood-opacity="0.12"/>
    </filter>
  </defs>
  <rect width="800" height="1000" fill="url(#bgGrad)"/>
  <ellipse cx="400" cy="765" rx="165" ry="26" fill="#121212" fill-opacity="0.08"/>
  <g filter="url(#shadow)">
    ${bottleBody}
  </g>
  <text x="400" y="410" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="6" fill="#121212">HYPHEN</text>
  <line x1="340" y1="432" x2="460" y2="432" stroke="#121212" stroke-opacity="0.2" stroke-width="1.5"/>
  <text x="400" y="485" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="600" fill="#121212">${percent}</text>
  <text x="400" y="525" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="500" letter-spacing="1.5" fill="#4a4a4a">${title}</text>
  <text x="400" y="555" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" fill="#6e6e6e">${subtitle}</text>
  <rect x="330" y="582" width="140" height="6" rx="3" fill="${accent}"/>
</svg>`;

  fs.writeFileSync(path.join(outDir, filename), svg, "utf8");
}

const products = [
  { filename: "product-serum-vitc.svg", title: "VITAMIN C SERUM", subtitle: "1% Vit E + Ferulic", percent: "10%", accent: "#E7A95A", bg: "#FAF4EC", shape: "dropper" },
  { filename: "product-sunscreen-matte.svg", title: "MATTE MAX", subtitle: "SPF 70+ PA++++", percent: "UV SHIELD", accent: "#7C8D97", bg: "#EEF2F5", shape: "tube" },
  { filename: "product-moisturizer-barrier.svg", title: "BARRIER REPAIR", subtitle: "Ceramide-Peptide", percent: "2% COMPLEX", accent: "#8FA89B", bg: "#EEF3EF", shape: "jar" },
  { filename: "product-cleanser-rice.svg", title: "RICE WATER", subtitle: "Brightening Cleanser", percent: "10% FERMENT", accent: "#D8CFC2", bg: "#F6F3EE", shape: "tube" },
  { filename: "product-lipbalm-peptide.svg", title: "PEPTIDE LIP BALM", subtitle: "Vit E + Squalane", percent: "1% VIT E", accent: "#D1888E", bg: "#F9F0F1", shape: "lipbalm" },
  { filename: "product-serum-retinal.svg", title: "RETINAL RESET PRO", subtitle: "Cellular Renewal", percent: "0.1%", accent: "#5A6B75", bg: "#EDF1F4", shape: "dropper" },
  { filename: "product-mask-icedunk.svg", title: "ICE DUNK MASK", subtitle: "Cooling Actives", percent: "31%", accent: "#79A7C3", bg: "#ECF4F8", shape: "jar" },
  { filename: "product-toner-ceramide.svg", title: "MILKY TONER", subtitle: "5% Rice + Ceramides", percent: "ESSENCE", accent: "#C5B9A5", bg: "#F7F4EF", shape: "mist" },
  { filename: "product-serum-tranexamic.svg", title: "DUAL PHASE SERUM", subtitle: "Tranexamic + Kojic", percent: "4% TXA", accent: "#C68B6B", bg: "#F8F2EE", shape: "dropper" },
  { filename: "product-sunscreen-cooling.svg", title: "FLUID COOLING", subtitle: "SPF 50 PA++++", percent: "ZERO CAST", accent: "#6BA3BE", bg: "#ECF3F7", shape: "tube" },
  { filename: "product-mist-hydrabiome.svg", title: "HYDRA BIOME MIST", subtitle: "Fermented Rice", percent: "AMPOULE", accent: "#8AA9A0", bg: "#EDF3F1", shape: "mist" },
  { filename: "product-combo-glow.svg", title: "AM GLOW ESSENTIALS", subtitle: "Cleanse • Treat • Protect", percent: "3-STEP KIT", accent: "#D4A36A", bg: "#F8F3EC", shape: "jar" },
];

for (const p of products) {
  bottleSvg(p);
}

// Hero editorial composition
const heroSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" width="1440" height="900">
  <defs>
    <linearGradient id="heroBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EEF2F5"/>
      <stop offset="55%" stop-color="#F6F1EB"/>
      <stop offset="100%" stop-color="#E9EFEA"/>
    </linearGradient>
    <radialGradient id="glow" cx="65%" cy="45%" r="45%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="heroShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="30" stdDeviation="28" flood-color="#121212" flood-opacity="0.14"/>
    </filter>
  </defs>
  <rect width="1440" height="900" fill="url(#heroBg)"/>
  <circle cx="960" cy="420" r="460" fill="url(#glow)"/>
  <g filter="url(#heroShadow)" transform="translate(760, 150)">
    <rect x="115" y="40" width="110" height="52" rx="10" fill="#18181b"/>
    <rect x="145" y="0" width="50" height="44" rx="16" fill="#121212"/>
    <rect x="85" y="92" width="170" height="360" rx="22" fill="#ffffff" fill-opacity="0.9" stroke="#d4d8dd" stroke-width="2"/>
    <rect x="85" y="165" width="170" height="215" fill="#ffffff"/>
    <text x="170" y="215" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="4" fill="#121212">HYPHEN</text>
    <text x="170" y="265" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="#121212">10% VIT C</text>
    <text x="170" y="295" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="#6e6e6e">FERULIC + VIT E</text>
    <rect x="125" y="325" width="90" height="5" rx="2.5" fill="#E7A95A"/>
  </g>
  <g filter="url(#heroShadow)" transform="translate(970, 320)">
    <rect x="20" y="0" width="230" height="62" rx="12" fill="#18181b"/>
    <rect x="28" y="62" width="214" height="225" rx="26" fill="#ffffff" stroke="#d4d8dd" stroke-width="2"/>
    <text x="135" y="140" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" letter-spacing="4" fill="#121212">HYPHEN</text>
    <text x="135" y="182" text-anchor="middle" font-family="system-ui, sans-serif" font-size="17" font-weight="600" fill="#121212">BARRIER REPAIR</text>
    <text x="135" y="208" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="#6e6e6e">2% CERAMIDE-PEPTIDE</text>
    <rect x="90" y="232" width="90" height="5" rx="2.5" fill="#8FA89B"/>
  </g>
</svg>`;
fs.writeFileSync(path.join(outDir, "hero-editorial.svg"), heroSvg, "utf8");
console.log("Generated", products.length + 1, "studio SVG assets in public/assets/");
