import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { BOTS, ORG, findBot, type Bot, type Logo } from "@librebots/ui/bots";
import * as fontkit from "fontkit";
import sharp from "sharp";
import { LINK_ICONS } from "../src/components/home/content.ts";

const OUT = new URL("../public/og/", import.meta.url);
const WIDTH = 1200;
const HEIGHT = 630;
const ICON = 256;

const COLOURS = {
  night: "#1b1b1a",
  ink: "#2c2c2a",
  dots: "#4a4a45",
  fog: "#a8a59a",
  sand: "#d9d6cc",
  paper: "#f1efe8",
  sheet: "#fffdf6",
  live: "#5dcaa5",
  antenna: "#ef9f27",
  every: "#b4b2a9",
};

const display = await loadFont("@fontsource/unbounded/files/unbounded-latin-800-normal.woff2");
const mono = await loadFont("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2");

async function loadFont(specifier: string): Promise<fontkit.Font> {
  const font = fontkit.create(await readFile(new URL(import.meta.resolve(specifier))));
  if ("fonts" in font) throw new Error(`${specifier} is a font collection`);
  return font;
}

function measure(font: fontkit.Font, value: string, size: number, tracking = 0): number {
  const run = font.layout(value);
  return (run.advanceWidth / font.unitsPerEm) * size + tracking * size * (run.glyphs.length - 1);
}

interface TextOptions {
  x: number;
  y: number;
  size: number;
  fill: string;
  anchor?: "start" | "middle" | "end";
  tracking?: number;
}

// Glyph outlines rather than <text>, so rendering needs no installed fonts.
function text(font: fontkit.Font, value: string, { x, y, size, fill, anchor = "start", tracking = 0 }: TextOptions) {
  const run = font.layout(value);
  const scale = size / font.unitsPerEm;
  const width = measure(font, value, size, tracking);
  let pen = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
  const outlines = run.glyphs.map((glyph, i) => {
    const outline = glyph.path.scale(scale, -scale).translate(pen, y).toSVG();
    pen += (run.positions[i]?.xAdvance ?? 0) * scale + tracking * size;
    return outline;
  });
  return `<path fill="${fill}" d="${outlines.join("")}"/>`;
}

function heading(lines: string[], x: number, middle: number, size: number): string {
  const leading = size * 0.94;
  const first = middle - ((lines.length - 1) * leading) / 2 + ((display.capHeight / display.unitsPerEm) * size) / 2;
  return lines
    .map((line, i) => text(display, line, { x, y: first + i * leading, size, fill: COLOURS.ink, tracking: -0.025 }))
    .join("");
}

interface Box {
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotate?: number;
}

// Reads absolute x y pairs only; curve handles count as points, close enough for these shapes.
function fit(path: string, { cx, cy, width, height, rotate = 0 }: Box) {
  const numbers = path.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
  const xs = numbers.filter((_, i) => i % 2 === 0);
  const ys = numbers.filter((_, i) => i % 2 === 1);
  const [left, top, right, bottom] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const scale = Math.min(width / (right - left), height / (bottom - top));
  return {
    scale,
    width: (right - left) * scale,
    height: (bottom - top) * scale,
    transform: `translate(${cx} ${cy}) rotate(${rotate}) scale(${scale}) translate(${-(left + right) / 2} ${-(top + bottom) / 2})`,
  };
}

interface MascotStyle {
  body: string;
  eyes: string;
  outline?: number;
  antenna?: boolean;
}

function mascot(logo: Logo, box: Box, { body, eyes, outline, antenna }: MascotStyle): string {
  const { scale, transform } = fit(logo.body, box);
  const stroke = outline
    ? ` stroke="${COLOURS.ink}" stroke-width="${(outline * 2) / scale}" stroke-linejoin="round" paint-order="stroke"`
    : "";
  return `<g transform="${transform}">
    <path d="${logo.body}" fill="${body}"${stroke}/>
    ${antenna ? `<circle cx="512" cy="235" r="40" fill="${COLOURS.antenna}"/>` : ""}
    <path d="${logo.eyes}" fill="${eyes}"/>
  </g>`;
}

function shadow(cx: number, cy: number, rx: number): string {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="12" fill="${COLOURS.ink}" fill-opacity="0.13"/>`;
}

function desk(app: string): string {
  const site = "librebots.org";
  const pill = measure(mono, site, 19) + 58;
  return `<defs>
    <pattern id="dots" width="33" height="33" patternUnits="userSpaceOnUse">
      <circle cx="16.5" cy="16.5" r="1.9" fill="${COLOURS.dots}"/>
    </pattern>
    <pattern id="stripes-dark" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="3" fill="${COLOURS.night}" fill-opacity="0.19"/>
    </pattern>
    <pattern id="stripes-light" width="8" height="8" patternUnits="userSpaceOnUse">
      <rect width="8" height="3" fill="${COLOURS.paper}" fill-opacity="0.15"/>
    </pattern>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${COLOURS.ink}"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#dots)"/>
  <rect width="${WIDTH}" height="57" fill="${COLOURS.night}"/>
  <rect width="${WIDTH}" height="54" fill="${COLOURS.paper}"/>
  ${mascot(ORG.logo, { cx: 38, cy: 27, width: 30, height: 36 }, { body: COLOURS.ink, eyes: COLOURS.paper, antenna: true })}
  ${text(mono, app, { x: 70, y: 34, size: 20, fill: COLOURS.ink })}
  <rect x="${WIDTH - 22 - pill}" y="11.5" width="${pill}" height="31" rx="15.5" fill="none" stroke="${COLOURS.ink}" stroke-width="3"/>
  <circle cx="${WIDTH - pill}" cy="27" r="6.5" fill="${COLOURS.live}"/>
  ${text(mono, site, { x: WIDTH - 40, y: 33.5, size: 19, fill: COLOURS.ink, anchor: "end" })}`;
}

const CARD_WINDOW = { x: 54, y: 96, width: 1077, height: 462 };
const TITLE_BAR = 57;
const MIDDLE = CARD_WINDOW.y + TITLE_BAR + (CARD_WINDOW.height - TITLE_BAR) / 2;

interface WindowOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  icon: Logo;
  accent?: string;
  shadows: string[];
  step?: number;
}

function window({ x, y, width, height, title, icon, accent, shadows, step = 15 }: WindowOptions): string {
  const bar = accent ?? COLOURS.ink;
  const ink = accent ? COLOURS.ink : COLOURS.paper;
  const label = measure(mono, title, 19) + 30;
  const frames = shadows.map(
    (colour, i) =>
      `<rect x="${x + (i + 1) * step}" y="${y + (i + 1) * step}" width="${width}" height="${height}" rx="18" fill="${colour}"/>`,
  );
  return `${frames.reverse().join("")}
  <clipPath id="window"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="18"/></clipPath>
  <g clip-path="url(#window)">
    <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${COLOURS.paper}"/>
    <rect x="${x}" y="${y}" width="${width}" height="54" fill="${bar}"/>
    <rect x="${x}" y="${y}" width="${width}" height="54" fill="url(#stripes-${accent ? "dark" : "light"})"/>
    <rect x="${x}" y="${y + 54}" width="${width}" height="3" fill="${COLOURS.night}"/>
  </g>
  <rect x="${x + 12}" y="${y + 9}" width="36" height="36" rx="8" fill="${bar}"/>
  ${mascot(icon, { cx: x + 30, cy: y + 27, width: 27, height: 27 }, { body: ink, eyes: bar })}
  <rect x="${x + width / 2 - label / 2}" y="${y + 12}" width="${label}" height="30" rx="9" fill="${bar}"/>
  ${text(mono, title, { x: x + width / 2, y: y + 33.5, size: 19, fill: ink, anchor: "middle" })}
  <rect x="${x + width - 72}" y="${y + 9}" width="60" height="36" rx="9" fill="${bar}"/>
  <rect x="${x + width - 64}" y="${y + 12.5}" width="14" height="29" rx="7" fill="none" stroke="${ink}" stroke-width="3"/>
  <rect x="${x + width - 37}" y="${y + 12.5}" width="14" height="29" rx="7" fill="${ink}" stroke="${ink}" stroke-width="3"/>
  <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="18" fill="none" stroke="${COLOURS.paper}" stroke-width="3"/>`;
}

function homeCard(): string {
  const box = { x: 66, y: 96, width: 1000, height: 430 };
  const each = 108;
  const gap = 28;
  const first = box.x + box.width / 2 - (BOTS.length * (each + gap) - gap) / 2 + each / 2;
  return `${desk(ORG.name)}
  ${window({ ...box, title: "about.libre", icon: ORG.logo, shadows: BOTS.map((bot) => bot.colour), step: 9 })}
  ${heading([ORG.name], box.x + box.width / 2 - measure(display, ORG.name, 100, -0.025) / 2, box.y + TITLE_BAR + 98, 100)}
  ${BOTS.map((bot, i) =>
    mascot(
      bot.logo,
      {
        cx: first + i * (each + gap),
        cy: box.y + TITLE_BAR + 262,
        width: each,
        height: each - 4,
        rotate: i % 2 ? 5 : -5,
      },
      { body: bot.colour, eyes: COLOURS.ink, outline: 4.5 },
    ),
  ).join("")}`;
}

const BOT_HEADING = Math.min(112, ...BOTS.map((bot) => 560 / measure(display, bot.short, 1, -0.025)));

function botCard(bot: Bot): string {
  const box = { cx: CARD_WINDOW.x + CARD_WINDOW.width - 215, cy: MIDDLE - 4, width: 290, height: 290 };
  const art = fit(bot.logo.body, box);
  return `${desk(bot.name)}
  ${window({ ...CARD_WINDOW, title: `~/bots/${bot.slug}`, icon: bot.logo, accent: bot.colour, shadows: [bot.colour] })}
  ${heading(["Libre", bot.short], CARD_WINDOW.x + 64, MIDDLE, BOT_HEADING)}
  ${shadow(box.cx, box.cy + art.height / 2 + 26, art.width * 0.3)}
  ${mascot(bot.logo, { ...box, rotate: -6 }, { body: bot.colour, eyes: COLOURS.ink, outline: 6 })}`;
}

function roadmapCard(): string {
  const ground = CARD_WINDOW.y + CARD_WINDOW.height - 78;
  const each = 84;
  const gap = 26;
  const flag = LINK_ICONS.roadmap;
  const flagBox = { cx: CARD_WINDOW.x + CARD_WINDOW.width - 150, cy: 0, width: 200, height: 200 };
  const flagShape = flag.logo.body + flag.outline;
  const goal = fit(flagShape, { ...flagBox, cy: ground - fit(flagShape, flagBox).height / 2 + 14 });
  const strip = [...BOTS.map((bot) => bot.colour), COLOURS.every];
  const segment = (CARD_WINDOW.width - 3) / strip.length;
  return `${desk("Roadmap")}
  ${window({ ...CARD_WINDOW, title: "roadmap.yaml", icon: ORG.logo, accent: COLOURS.sand, shadows: [COLOURS.fog] })}
  ${strip.map((colour, i) => `<rect x="${CARD_WINDOW.x + 1.5 + i * segment}" y="${CARD_WINDOW.y + TITLE_BAR}" width="${segment + 0.5}" height="9" fill="${colour}"/>`).join("")}
  ${heading(["Roadmap"], CARD_WINDOW.x + 64, CARD_WINDOW.y + TITLE_BAR + 105, 100)}
  <rect x="${CARD_WINDOW.x + 40}" y="${ground}" width="${CARD_WINDOW.width - 80}" height="6" rx="3" fill="${COLOURS.ink}"/>
  <g transform="${goal.transform}">
    <path d="${flag.outline}" fill="none" stroke="${COLOURS.ink}" stroke-width="64" stroke-linecap="round"/>
    <path d="${flag.logo.body}" fill="${COLOURS.ink}"/>
    <path d="${flag.logo.eyes}" fill="${COLOURS.paper}"/>
  </g>
  ${BOTS.map((bot, i) => {
    const box = {
      cx: CARD_WINDOW.x + 110 + i * (each + gap),
      cy: 0,
      width: each,
      height: each,
      rotate: i % 2 ? 7 : -7,
    };
    const hop = (i % 2) * 10;
    return mascot(
      bot.logo,
      { ...box, cy: ground - fit(bot.logo.body, box).height / 2 - 6 - hop },
      { body: bot.colour, eyes: COLOURS.ink, outline: 4 },
    );
  }).join("")}`;
}

function docsCard(): string {
  const page = LINK_ICONS.docs.logo;
  const box = { cx: CARD_WINDOW.x + CARD_WINDOW.width - 230, cy: MIDDLE - 6, width: 250, height: 250 };
  const front = fit(page.body, box);
  const sheet = (dx: number, rotate: number, fill: string) => {
    const placed = fit(page.body, { ...box, cx: box.cx + dx, rotate });
    const line = 6 / placed.scale;
    const face = `<path d="${page.eyes}" fill="${COLOURS.ink}"/>
      <path d="M347 697 H677 M347 767 H563" stroke="${COLOURS.ink}" stroke-opacity="0.22" stroke-width="34" stroke-linecap="round"/>`;
    return `<g transform="${placed.transform}">
      <path d="${page.body}" fill="${fill}" stroke="${COLOURS.ink}" stroke-width="${line * 2}" stroke-linejoin="round" paint-order="stroke"/>
      <path d="M620 176 L620 300 C620 322 638 340 660 340 L784 340" fill="none" stroke="${COLOURS.ink}" stroke-width="${line}" stroke-linejoin="round"/>
      ${fill === COLOURS.sheet ? face : ""}
    </g>`;
  };
  return `${desk("Docs")}
  ${window({ ...CARD_WINDOW, title: "~/docs", icon: ORG.logo, accent: COLOURS.sand, shadows: [COLOURS.fog] })}
  ${heading(["Docs"], CARD_WINDOW.x + 64, MIDDLE, 112)}
  ${shadow(box.cx, box.cy + front.height / 2 + 34, front.width * 0.42)}
  ${sheet(-70, -16, findBot("starboard").colour)}
  ${sheet(70, 10, findBot("welcome").colour)}
  ${sheet(0, -3, COLOURS.sheet)}`;
}

function iconTile(logo: Logo, tile: string, body: string, antenna = false): string {
  const box = { cx: ICON / 2, cy: ICON / 2 + (antenna ? 6 : 0), width: 150, height: 160 };
  return `<rect width="${ICON}" height="${ICON}" fill="${tile}"/>
  ${mascot(logo, box, { body, eyes: tile, antenna })}`;
}

async function save(name: string, svg: string, width: number, height: number): Promise<void> {
  const document = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${svg}</svg>`;
  const png = await sharp(Buffer.from(document)).png({ compressionLevel: 9, palette: true }).toBuffer();
  await writeFile(new URL(name, OUT), png);
  console.log(`site/public/og/${name}: ${Math.ceil(png.length / 1024)} KB`);
}

const CARDS: [string, string][] = [
  ["home.png", homeCard()],
  ...BOTS.map((bot): [string, string] => [`${bot.slug}.png`, botCard(bot)]),
  ["roadmap.png", roadmapCard()],
  ["docs.png", docsCard()],
];
const ICONS: [string, string][] = [
  ["icons/libre-bots.png", iconTile(ORG.logo, COLOURS.ink, ORG.colour, true)],
  ...BOTS.map((bot): [string, string] => [`icons/${bot.slug}.png`, iconTile(bot.logo, bot.colour, COLOURS.ink)]),
];

await rm(OUT, { recursive: true, force: true });
await mkdir(new URL("icons/", OUT), { recursive: true });
for (const [name, svg] of CARDS) await save(name, svg, WIDTH, HEIGHT);
for (const [name, svg] of ICONS) await save(name, svg, ICON, ICON);
