// Generates soft illustrated product images used by the demo catalogue (public/demo/*.svg).
// Replace them with real product photos from Admin → Products.
import { mkdirSync, writeFileSync } from "node:fs";

const out = new URL("../public/demo/", import.meta.url);
mkdirSync(out, { recursive: true });

const bg = (a, b) => `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="800" height="800" fill="url(#bg)"/><circle cx="640" cy="150" r="190" fill="#fff" opacity=".25"/><ellipse cx="400" cy="690" rx="230" ry="28" fill="#2a1f1d" opacity=".08"/>`;

const label = (x, y, w, title, sub, color) => `<rect x="${x}" y="${y}" width="${w}" height="120" rx="14" fill="#fff" opacity=".92"/>
<text x="${x + w / 2}" y="${y + 55}" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="${color}" font-weight="600">${title}</text>
<text x="${x + w / 2}" y="${y + 90}" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" letter-spacing="3" fill="#5e4d48">${sub}</text>`;

const shapes = {
  dropper: (c, t, s) => `<rect x="372" y="120" width="56" height="70" rx="14" fill="#2a1f1d"/><rect x="384" y="186" width="32" height="40" fill="#e8d9cf"/>
<rect x="300" y="222" width="200" height="460" rx="48" fill="${c}"/><rect x="318" y="240" width="40" height="420" rx="20" fill="url(#gl)"/>${label(315, 400, 170, t, s, "#2a1f1d")}`,
  jar: (c, t, s) => `<rect x="230" y="330" width="340" height="70" rx="18" fill="#2a1f1d"/><rect x="215" y="395" width="370" height="290" rx="60" fill="${c}"/>
<rect x="240" y="410" width="60" height="250" rx="30" fill="url(#gl)"/>${label(280, 470, 240, t, s, "#2a1f1d")}`,
  tube: (c, t, s) => `<path d="M290 150h220l-24 470H314Z" fill="${c}"/><rect x="292" y="135" width="216" height="26" rx="6" fill="${c}" opacity=".8"/>
<rect x="340" y="620" width="120" height="66" rx="12" fill="#2a1f1d"/><rect x="310" y="170" width="34" height="430" rx="17" fill="url(#gl)"/>${label(318, 300, 164, t, s, "#2a1f1d")}`,
  bottle: (c, t, s) => `<rect x="360" y="110" width="80" height="80" rx="12" fill="#2a1f1d"/><rect x="390" y="80" width="20" height="40" fill="#2a1f1d"/><path d="M320 80h90v14h-90Z" fill="#2a1f1d"/>
<rect x="285" y="185" width="230" height="500" rx="40" fill="${c}"/><rect x="305" y="205" width="44" height="460" rx="22" fill="url(#gl)"/>${label(305, 380, 190, t, s, "#2a1f1d")}`,
  compact: (c, t, s) => `<ellipse cx="400" cy="470" rx="230" ry="200" fill="${c}"/><ellipse cx="400" cy="455" rx="190" ry="160" fill="#fff" opacity=".35"/>
<ellipse cx="400" cy="455" rx="140" ry="115" fill="#e2b8a3"/>${label(300, 600, 200, t, s, "#2a1f1d").replace('height="120"', 'height="80"').replace(/y="(\d+)" text-anchor="middle" font-family="Arial/, 'y="668" text-anchor="middle" font-family="Arial').replace(/y="655"/, 'y="640"')}`,
  lipstick: (c, t, s) => `<path d="M360 170q40-60 80 0v130h-80Z" fill="${c}"/><rect x="345" y="295" width="110" height="80" rx="8" fill="#c9a24a"/>
<rect x="330" y="370" width="140" height="310" rx="20" fill="#2a1f1d"/>${label(340, 470, 120, t, s, "#2a1f1d").replace('font-size="30"', 'font-size="22"')}`,
};

const products = [
  ["vitamin-c-serum", "dropper", "#f2b544", ["#fdf1dc", "#f6d7a8"], "Vit C", "SERUM"],
  ["niacinamide-serum", "dropper", "#d9c8f0", ["#f4effb", "#e2d6f3"], "Niacin", "10% SERUM"],
  ["hyaluronic-serum", "dropper", "#9fd3e6", ["#eef8fb", "#cfe9f2"], "Hydra", "SERUM"],
  ["aloe-gel", "jar", "#8fcf9f", ["#eef8f0", "#cdebd4"], "Aloe", "SOOTHING GEL"],
  ["night-cream", "jar", "#b58aa8", ["#f6eef4", "#e6d0df"], "Night", "REPAIR CREAM"],
  ["moisturizer", "jar", "#f3d1c6", ["#fdf3ef", "#f6dcd3"], "Daily", "MOISTURIZER"],
  ["sunscreen", "tube", "#f6c453", ["#fff7e3", "#fbe4a8"], "SPF 50", "SUNSCREEN"],
  ["face-wash", "tube", "#9dd0c4", ["#eef8f5", "#cde9e2"], "Gentle", "CLEANSER"],
  ["toner", "bottle", "#f1b9c6", ["#fdf0f3", "#f6d3dc"], "Rose", "TONER"],
  ["hair-oil", "bottle", "#c7a35a", ["#faf3e3", "#ecd9ad"], "Herbal", "HAIR OIL"],
  ["compact-powder", "compact", "#2a1f1d", ["#f7efea", "#ead8cf"], "Matte", "POWDER"],
  ["matte-lipstick", "lipstick", "#a3324f", ["#fbeef1", "#f0cfd7"], "Rouge", "MATTE"],
];

for (const [name, shape, color, [a, b], title, sub] of products) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">${bg(a, b)}${shapes[shape](color, title, sub)}</svg>`;
  writeFileSync(new URL(`${name}.svg`, out), svg);
}

// Category tiles
const cats = [
  ["cat-skincare", "#f6d7a8", "#fdf1dc", "dropper", "#f2b544"],
  ["cat-makeup", "#f0cfd7", "#fbeef1", "lipstick", "#a3324f"],
  ["cat-haircare", "#ecd9ad", "#faf3e3", "bottle", "#c7a35a"],
  ["cat-bodycare", "#cdebd4", "#eef8f0", "jar", "#8fcf9f"],
  ["cat-sun", "#fbe4a8", "#fff7e3", "tube", "#f6c453"],
];
for (const [name, a, b, shape, color] of cats) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">${bg(b, a)}${shapes[shape](color, "", "").replace(/<rect x="\d+" y="\d+" width="\d+" height="(120|80)" rx="14"[^>]*\/>/, "")}</svg>`;
  writeFileSync(new URL(`${name}.svg`, out), svg);
}

// Hero composition
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900">
<defs><radialGradient id="h" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fbe9e4"/><stop offset="1" stop-color="#eed6cf"/></radialGradient>
<linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="900" height="900" rx="48" fill="url(#h)"/>
<circle cx="450" cy="420" r="300" fill="#fff" opacity=".45"/>
<path d="M120 700c80-60 180-70 260-30s170 40 250-10 140-40 160-20v260H120Z" fill="#d8a7a0" opacity=".35"/>
<ellipse cx="450" cy="760" rx="330" ry="34" fill="#6e2a41" opacity=".12"/>
<g><rect x="410" y="170" width="80" height="90" rx="18" fill="#2a1f1d"/><rect x="430" y="255" width="40" height="40" fill="#e8d9cf"/>
<rect x="345" y="290" width="210" height="470" rx="54" fill="#8e3b55"/><rect x="365" y="310" width="44" height="430" rx="22" fill="url(#gl)"/>
<text x="450" y="520" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fbf7f4" font-weight="600">Ruper</text>
<text x="450" y="556" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#fbf7f4" font-weight="600">Rahossho</text>
<text x="450" y="600" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" letter-spacing="4" fill="#f5ead3">GLOW SERUM</text></g>
<g><rect x="135" y="560" width="200" height="50" rx="14" fill="#2a1f1d"/><rect x="125" y="605" width="220" height="160" rx="40" fill="#f3d1c6"/><rect x="145" y="618" width="34" height="130" rx="17" fill="url(#gl)"/></g>
<g><path d="M610 380h120l-14 300h-92Z" fill="#f6c453"/><rect x="636" y="680" width="68" height="80" rx="12" fill="#2a1f1d"/><rect x="620" y="395" width="22" height="270" rx="11" fill="url(#gl)"/></g>
<g fill="#9a6a12" opacity=".7"><circle cx="230" cy="260" r="6"/><circle cx="690" cy="250" r="4"/><circle cx="760" cy="330" r="7"/><circle cx="180" cy="430" r="4"/></g>
<path d="M235 205l8 22 22 8-22 8-8 22-8-22-22-8 22-8Z" fill="#fff"/><path d="M700 170l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z" fill="#fff"/>
</svg>`;
writeFileSync(new URL("hero.svg", out), hero);
console.log("Demo art written to public/demo");
