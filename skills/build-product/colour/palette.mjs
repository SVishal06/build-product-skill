#!/usr/bin/env node
// Picks colours from Sanzo Wada's "A Dictionary of Color Combinations" (348 combinations, wada.txt)
// and turns one into website tokens with checked contrast.
//
//   node palette.mjs find [--mood bold|calm] [--hue red,blue] [--near "#ff304f"] [--for "project name"] [--count 6]
//   node palette.mjs show 257                       tokens for one combination
//   node palette.mjs preview 257,117,232 out.html   a page to compare them by eye
//   node palette.mjs used 257 "project name"        remember it, so later projects get other colours
//
// The book's colours are never altered where they are used as grounds and accents. Only the paper, the
// text and the quiet text are derived from them, because the book has few colours light or dark enough to read on.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ---------- Data ----------
const here = path.dirname(fileURLToPath(import.meta.url));
const usedFile = path.join(os.homedir(), ".build-product", "used-colours.txt"); // outside the skill, so updates keep it
const combos = new Map();
const colours = fs.readFileSync(path.join(here, "wada.txt"), "utf8").trim().split(/\r?\n/).map((line) => {
  const a = line.indexOf("|"), b = line.lastIndexOf("|"); // two names contain a bar themselves
  const c = { hex: "#" + line.slice(0, a), name: line.slice(a + 1, b) };
  Object.assign(c, toLch(c.hex));
  for (const n of line.slice(b + 1).split(" ").map(Number)) combos.set(n, [...(combos.get(n) ?? []), c]);
  return c;
});

// ---------- Colour maths (OKLCH and WCAG contrast) ----------
function linear(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
}
function toLch(hex) {
  const [r, g, b] = linear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
function toHex(L, C, H) {
  for (let c = C; ; c = Math.max(0, c - 0.004)) {
    const a = c * Math.cos((H * Math.PI) / 180), b = c * Math.sin((H * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c === 0 || rgb.every((v) => v > -0.0005 && v < 1.0005))
      return "#" + rgb.map((v) => Math.min(1, Math.max(0, v))).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0")).join("");
  }
}
const lum = (hex) => linear(hex).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// ---------- From a combination to roles ----------
const HUES = [["red", 12, 42], ["orange", 42, 75], ["yellow", 75, 118], ["green", 118, 180], ["blue", 180, 280], ["purple", 280, 340], ["pink", 340, 372]];
function family(c) {
  if (c.C < 0.03) return "neutral";
  const h = c.H < 12 ? c.H + 360 : c.H;
  const name = HUES.find(([, a, b]) => h >= a && h < b)[0];
  if (name === "yellow" && c.H > 100 && c.L < 0.65) return "green"; // olive
  if (["red", "orange", "yellow"].includes(name) && ((c.C < 0.12 && c.L < 0.62) || (c.C < 0.06 && c.L < 0.75))) return "brown";
  return name === "red" && c.L > 0.75 ? "pink" : name;
}
function quiet(from, ground, target) {
  // Secondary text: move from the ground's side towards the ink until it reads at 4.5:1 or better.
  const dark = lum(ground) < 0.18;
  for (let L = dark ? 0.55 : 0.62; L > 0.1 && L < 0.99; L += dark ? 0.01 : -0.01) {
    const hex = toHex(L, Math.min(from.C, 0.03), from.H);
    if (contrast(hex, ground) >= target) return hex;
  }
  return dark ? "#ffffff" : "#000000";
}
function roles(n) {
  const set = combos.get(n);
  const byL = [...set].sort((a, b) => a.L - b.L);
  const dark = byL[0], light = byL.at(-1);
  const ink = dark.L <= 0.3 ? dark.hex : toHex(0.2, Math.min(dark.C, 0.04), dark.H);
  const paper = light.L >= 0.94 && light.C < 0.05 ? light.hex : toHex(0.965, Math.min(light.C, 0.014), light.H);
  // The accent is the strongest colour that is not already doing the ink's or the paper's job.
  const free = set.filter((c) => c.hex !== ink && c.hex !== paper);
  const accent = [...(free.length ? free : set)].sort((a, b) => b.C - a.C)[0];
  const on = (hex) => {
    const [text, r] = [[ink, contrast(ink, hex)], [paper, contrast(paper, hex)]].sort((a, b) => b[1] - a[1])[0];
    return { text, ratio: r, ok: r >= 4.5 };
  };
  return { n, set, ink, paper, accent, support: set.filter((c) => c !== accent && c.hex !== ink && c.hex !== paper), on };
}

// ---------- Ranking ----------
function score(r, mood) {
  const { set, accent, on } = r;
  const Ls = set.map((c) => c.L);
  const spread = Math.max(...Ls) - Math.min(...Ls);
  let s = spread * 2 + (on(accent.hex).ok ? 1.5 : -2) + r.support.filter((c) => on(c.hex).ok).length * 0.3;
  if (mood === "calm") s -= Math.max(...set.map((c) => c.C)) * 25;
  // bold: one vivid colour strong enough to fill a whole section, against one that is nearly black,
  // with at most one other vivid colour as a signal. More than that turns into a circus.
  else s += accent.C * 7 + (Math.min(...Ls) < 0.32 ? 1.2 : 0) - Math.max(0, set.filter((c) => c.C > 0.11).length - 2) * 1.6 - (set.length > 3 ? 0.4 : 0);
  return s;
}
const POOL = 0.3; // the best 30% count as good enough
function jitter(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  // Final mix. Without it, numbers that differ only in the last digit land side by side.
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

function find(o) {
  const wanted = o.hue?.split(",").map((h) => h.trim().toLowerCase()).filter(Boolean) ?? [];
  const known = [...HUES.map((h) => h[0]), "brown", "neutral"];
  const bad = wanted.filter((h) => !known.includes(h));
  if (bad.length) fail(`Unknown hue: ${bad.join(", ")}. Use ${known.join(", ")}.`);
  let near;
  if (o.near) {
    if (!/^#?[0-9a-f]{6}$/i.test(o.near)) fail('--near needs a colour like "#ff304f"');
    const t = toLch("#" + o.near.replace("#", ""));
    const xy = (c) => [c.L, c.C * Math.cos((c.H * Math.PI) / 180), c.C * Math.sin((c.H * Math.PI) / 180)];
    const d = (c) => Math.hypot(...xy(c).map((v, i) => v - xy(t)[i]));
    near = [...colours].sort((a, b) => d(a) - d(b)).slice(0, 3);
    console.log(`Closest in the book: ${near.map((c) => `${c.name} ${c.hex}`).join(", ")}\n`);
  }
  // Combinations already used in a project are left out, unless a brand colour limits the choice.
  const used = new Map((fs.existsSync(usedFile) ? fs.readFileSync(usedFile, "utf8") : "").split(/\r?\n/).map((l) => l.match(/^(\d+)\s+(.+)$/)).filter(Boolean).map((m) => [Number(m[1]), m[2]]));
  let list = [...combos.keys()].filter((n) => near || !used.has(n)).map(roles)
    .filter((r) => wanted.every((h) => r.set.some((c) => family(c) === h)))
    .filter((r) => !near || r.set.some((c) => near.includes(c)))
    .filter((r) => o.mood === "calm" || near || wanted.length || r.accent.C >= 0.11) // bold needs a strong main colour
    .map((r) => ({ ...r, s: score(r, o.mood) }))
    .sort((a, b) => b.s - a.s);
  // The score only decides which are good enough. Among those the project name picks, so that every good
  // combination gets a turn and projects do not all end up looking alike.
  if (o.for && !near) list = list.slice(0, Math.max(12, Math.ceil(list.length * POOL))).map((r) => ({ ...r, s: jitter(`${o.for}:${r.n}`) })).sort((a, b) => b.s - a.s);
  if (!list.length) fail("No combination has all of those. Ask for fewer hues.");
  const picked = [];
  for (const r of list) {
    if (picked.length >= (Number(o.count) || 6)) break;
    if (picked.filter((p) => p.accent === r.accent).length < (near ? 9 : 1)) picked.push(r); // variety
  }
  for (const r of picked) console.log(line(r) + (used.has(r.n) ? `\n          already used: ${used.get(r.n)}` : ""));
  console.log(`\nCompare by eye: node palette.mjs preview ${picked.slice(0, 3).map((r) => r.n).join(",")} palettes.html`);
}
const line = (r) => `No. ${String(r.n).padEnd(4)} ${r.set.map((c) => `${c.name} ${c.hex} (${family(c)})`).join(" + ")}\n          accent ${r.accent.name}, text on it ${r.on(r.accent.hex).text} at ${r.on(r.accent.hex).ratio.toFixed(1)}:1${r.on(r.accent.hex).ok ? "" : "  LARGE TEXT OR SHAPES ONLY"}`;

// ---------- Tokens ----------
function tokens(r) {
  const inkC = toLch(r.ink), paperC = toLch(r.paper);
  const lightSunk = toHex(paperC.L - 0.035, paperC.C + 0.004, paperC.H), darkRaised = toHex(Math.min(inkC.L + 0.055, 0.34), inkC.C, inkC.H);
  const out = [
    `/* Wada no. ${r.n}: ${r.set.map((c) => c.name).join(" + ")} */`,
    ":root {",
    "  color-scheme: light dark;",
    "  /* from the book, unaltered */",
  ];
  const book = [["accent", r.accent], ...r.support.map((c, i) => [`support-${i + 1}`, c])];
  for (const [name, c] of book) {
    const on = r.on(c.hex);
    out.push(`  --${name}: ${c.hex}; /* ${c.name} */`, `  --on-${name}: ${on.text}; /* ${on.ratio.toFixed(1)}:1${on.ok ? "" : ", large text or shapes only"} */`);
  }
  out.push(
    "  /* derived from the darkest and lightest, for reading */",
    `  --paper: light-dark(${r.paper}, ${r.ink});`,
    `  --paper-2: light-dark(${lightSunk}, ${darkRaised});`,
    `  --ink: light-dark(${r.ink}, ${r.paper});`,
    // Checked on the second surface too, which is the harder one to read on.
    `  --muted: light-dark(${quiet(inkC, lightSunk, 4.6)}, ${quiet(paperC, darkRaised, 4.6)});`,
    `  --line: light-dark(${toHex(paperC.L - 0.11, paperC.C + 0.006, paperC.H)}, ${toHex(Math.min(inkC.L + 0.15, 0.45), inkC.C, inkC.H)});`,
    "}",
  );
  const a = r.accent.hex;
  out.push(`/* Accent as text or a thin line: on light ${contrast(a, r.paper).toFixed(1)}:1, on dark ${contrast(a, r.ink).toFixed(1)}:1. Text needs 4.5, lines and icons 3. */`);
  return out.join("\n");
}

// ---------- Preview ----------
function preview(ns, file) {
  const card = (n) => {
    const r = roles(n), on = r.on(r.accent.hex);
    const swatches = r.set.map((c) => `<li style="background:${c.hex};color:${contrast(c.hex, r.ink) > contrast(c.hex, r.paper) ? r.ink : r.paper}">${c.name}<br>${c.hex}</li>`).join("");
    const blocks = r.support.map((c) => `<div class="b" style="background:${c.hex};color:${r.on(c.hex).text}"><h3>Support</h3><p>${r.on(c.hex).ok ? "Good for a section or a card." : "Large text or shapes only."}</p></div>`).join("");
    return `<section style="background:${r.paper};color:${r.ink}"><div class="hero" style="background:${r.accent.hex};color:${on.text}"><p>Combination ${n}</p><h2>Open today until nine</h2><p>A solid section in the accent colour, with real text on it.</p><span class="btn" style="background:${on.text};color:${contrast(on.text, r.accent.hex) >= 4.5 ? r.accent.hex : on.text === r.ink ? r.paper : r.ink}">Main action</span></div><div class="row"><div class="b"><h3>Paper</h3><p>Body text on the light surface.</p></div><div class="b" style="background:${r.ink};color:${r.paper}"><h3>Ink</h3><p>Body text on the dark surface.</p></div>${blocks}</div><ul>${swatches}</ul></section>`;
  };
  fs.writeFileSync(file, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Colour options</title><style>*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,sans-serif}h2{font-size:clamp(2rem,6vw,4.5rem);line-height:1;margin:.3em 0;letter-spacing:-.02em}h3,p{margin:0}.hero{padding:clamp(24px,5vw,64px)}.btn{display:inline-block;margin-top:24px;padding:12px 24px;border-radius:4px;font-weight:600}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.b{padding:32px clamp(24px,5vw,64px)}ul{display:flex;flex-wrap:wrap;list-style:none;margin:0;padding:0}li{flex:1 1 140px;padding:16px;font-size:14px}</style>${ns.map(card).join("")}</html>\n`);
  console.log(`Wrote ${path.resolve(file)}`);
}

// ---------- Command line ----------
function fail(message) {
  console.error(message);
  process.exit(2);
}
function number(text) {
  const n = Number(text);
  if (!combos.has(n)) fail(`"${text}" is not a combination number. Use 1 to ${combos.size}.`);
  return n;
}
const [command, ...rest] = process.argv.slice(2);
if (command === "find") {
  const o = { mood: "bold" };
  for (let i = 0; i < rest.length; i += 2) {
    const key = rest[i].replace(/^--/, "");
    if (!["mood", "hue", "near", "for", "count"].includes(key) || rest[i + 1] === undefined) fail(`Unknown or empty option: ${rest[i]}`);
    o[key] = rest[i + 1];
  }
  if (!["bold", "calm"].includes(o.mood)) fail("--mood is bold or calm");
  find(o);
} else if (command === "show" && rest[0]) console.log(tokens(roles(number(rest[0]))));
else if (command === "preview" && rest[1]) preview(rest[0].split(",").map(number), rest[1]);
else if (command === "used" && rest[1]) {
  const entry = `${number(rest[0])} ${rest[1].replace(/\s+/g, " ").trim()}`;
  fs.mkdirSync(path.dirname(usedFile), { recursive: true });
  const before = fs.existsSync(usedFile) ? fs.readFileSync(usedFile, "utf8").trimEnd() : "";
  if (!before.split(/\r?\n/).includes(entry)) fs.writeFileSync(usedFile, `${before ? before + "\n" : ""}${entry}\n`);
  console.log(`Saved in ${usedFile}`);
} else fail('Usage: palette.mjs find [--mood bold|calm] [--hue red,blue] [--near "#ff304f"] [--for "name"] | show <number> | preview <n,n,n> <file.html> | used <number> "project"');
