/*
 * Draws every picture in the README: node art/build.mjs
 * Characters, filler and the laurel come from sprite-kit.js, a copy of the kit behind
 * rishitsrinivas.com. Text is set as outlines from glyphs.json (Figtree 800, Host Grotesk 500
 * and 600), because GitHub shows these files as images and images can't load web fonts.
 * logos.json holds the technology logos (mostly Simple Icons), as [box size, shapes].
 */
import "./sprite-kit.js";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] ?? join(here, "..", "assets");
const fonts = JSON.parse(readFileSync(join(here, "glyphs.json"), "utf8"));
const logos = JSON.parse(readFileSync(join(here, "logos.json"), "utf8"));
const { limb, body, face, library } = globalThis.SpriteKit;

const themes = {
  light: { ink: "#111111", paper: "#fbfbf9", limb: "#1d1c1f", sand: "#e5dacb", pebble: "#f3f1ea" },
  /* The pebbles are see-through here, so they sit right on any of GitHub's dark themes. */
  dark: { ink: "#f6f5f1", paper: "#121211", limb: "#f2f0ea", sand: "#4a4640", pebble: "rgb(255 255 255 / 4.5%)" },
};
const [sun, coral, orange, rose, leaf, teal, sky, violet] = [
  "#ffbd2e", "#ff5a45", "#ff8f3c", "#ff6f9f", "#36b36a", "#16a99b", "#3f9dff", "#8b63f6",
];

/* ---- What the pictures say. Every fact is on rishitsrinivas.com. ---- */

const worlds = [
  { file: "pantri", name: "Pantri", who: "pear", facts: [["4 figures", "MRR"], ["Live", "by clinic invitation"]], big: ["banana", "tomato", "carrot"] },
  { file: "headsup", name: "HeadsUp!", who: "glasses", facts: [["Cal Hacks 13.0", "in 2026"], ["39 hours", "to build it"]], big: ["voice", ["key", coral]] },
  { file: "claire", name: "Claire", who: "drop", facts: [["Founder", "and technical lead"], ["Web + iOS", "one product"]], big: ["suds", "serum"] },
  { file: "clique", name: "Clique", who: "puzzle", facts: [["Live", "in beta"], ["70", "requests at once"]], big: ["cursor"] },
  { file: "momentum", name: "Momentum.AI", who: "pill", facts: [["3rd place", "AI track, HackHayward"], ["Hands-free", "a wearable takes notes"]], big: ["plaster", "pulse"] },
];
/* `big` is the piece borrowed from the project and `bits` the white ones: name, x, y, size, turn. */
const small = [
  { file: "noti", name: "Noti", who: "mic", big: ["cards", 240, 184, 42], bits: [["ring", 32, 36, 11], ["dot", 36, 196, 9], ["plus", 248, 36, 12]] },
  { file: "happy-hollow", name: "Happy Hollow", who: "paw", big: ["pin", 42, 48, 40], bits: [["plus", 34, 196, 12], ["ring", 246, 196, 11], ["dot", 250, 32, 9]] },
  { file: "saffron", name: "Saffron", who: "crocus", big: ["chili", 238, 178, 42], bits: [["ring", 32, 34, 11], ["plus", 38, 176, 12], ["dot", 248, 34, 9]] },
  { file: "zerog", name: "ZEROg", who: "planet", big: ["satellite", 46, 48, 52], bits: [["dot", 38, 194, 9], ["plus", 236, 184, 12], ["ring", 250, 92, 11]] },
  { file: "chameleon-guys", name: "Chameleon Guys!", who: "palette", big: ["roller", 236, 184, 44], bits: [["plus", 30, 102, 12], ["dot", 28, 196, 9], ["ring", 250, 104, 11]] },
  { file: "sweet-smash", name: "Sweet Smash", who: "candy", big: ["lollipop", 48, 172, 42], bits: [["dot", 32, 38, 9], ["ring", 240, 192, 11], ["plus", 246, 38, 12]] },
];

/* What goes around the planet: name, whose colors, and its logo if that has another name. */
const skills = {
  languages: [["TypeScript", "pill"], ["Python", "glasses"], ["Java", "crocus"], ["Swift", "puzzle"], ["C++", "candy"], ["SQL", "drop"], ["JavaScript", "glasses"], ["C#", "pear"]],
  ai: [["Claude", "crocus"], ["OpenAI", "drop"], ["Gemini", "pill"], ["Grok", "planet"], ["NVIDIA", "mic"], ["OpenRouter", "pear"], ["Qwen", "candy"], ["MCP", "puzzle"], ["ElevenLabs", "glasses"], ["Perplexity", "paw"]],
  rest: [["React", "pill"], ["PostgreSQL", "candy"], ["FastAPI", "drop"], ["AWS", "crocus"], ["Next.js", "planet"], ["Docker", "pill"], ["Node.js", "mic"], ["Git", "puzzle"], ["React Native", "paw", "React"], ["Supabase", "drop"], ["Unity", "palette"], ["Tailwind CSS", "paw"], ["Vite", "pear"], ["Android", "mic"], ["Three.js", "crocus"], ["Vitest", "palette"], ["Drizzle", "glasses"]],
};
/* A phone has room for two rings. */
const phoneSkills = {
  ai: ["Claude", "OpenAI", "Gemini", "Grok", "NVIDIA", "Qwen", "MCP"],
  rest: ["TypeScript", "React", "Python", "Next.js", "Java", "PostgreSQL", "Swift", "Supabase", "C++", "FastAPI", "SQL", "Docker", "React Native", "AWS"],
};
/* The projects that use each one, checked against the site and each project's own code. */
const used = [
  ["React", "React", ["pear", "drop", "puzzle", "pill", "mic", "paw", "crocus", "planet"]],
  ["TypeScript", "TypeScript", ["pear", "puzzle", "pill", "mic", "paw", "crocus", "planet"]],
  ["AI models", "AI models", ["pear", "glasses", "drop", "pill", "mic", "crocus"]],
  ["PostgreSQL", "PostgreSQL", ["pear", "drop", "puzzle", "pill", "crocus"]],
  ["Next.js", "Next.js", ["drop", "puzzle", "pill", "paw"]],
  ["Supabase", "Supabase", ["drop", "puzzle", "mic", "paw"]],
  ["Tailwind CSS", "Tailwind CSS", ["pear", "puzzle", "crocus", "planet"]],
  ["Python, FastAPI", "Python", ["glasses", "drop"]],
  ["React Native", "React", ["drop", "paw"]],
  ["Three.js", "Three.js", ["paw", "candy"]],
  ["AWS, Docker", "Docker", ["pear"]],
  ["Swift", "Swift", ["drop"]],
  ["Java", "Java", ["candy"]],
  ["C#, Unity", "Unity", ["palette"]],
];

/* ---- Helpers ---- */

const n = (value) => String(Math.round(value * 100) / 100);
const all = (parts, draw) =>
  [parts ?? []].flat().map((part) => (typeof part === "string" ? part : draw(part))).join("");
const at = (x, y, inside) => `<g transform="translate(${n(x)} ${n(y)})">${inside}</g>`;

/** The drawn edges of a character in its 400 box: left, top, right, bottom. */
const edges = {
  cast: {
    initial: [3, 57, 376, 342], puzzle: [62, 49, 352, 370], glasses: [10, 104, 383, 361], drop: [50, 29, 387, 384],
    pear: [46, 32, 406, 385], pill: [84, 40, 318, 365], mic: [90, 29, 378, 386], paw: [48, 55, 366, 365],
    crocus: [42, 34, 354, 371], planet: [30, 81, 372, 358], palette: [36, 59, 409, 386], candy: [19, 87, 381, 359],
  },
  poses: {
    puzzle: [34, 52, 376, 376], glasses: [-2, 82, 401, 384], drop: [16, 40, 417, 398],
    pear: [22, 32, 406, 386], pill: [42, 40, 358, 382], mic: [52, 31, 400, 394],
    paw: [4, 66, 394, 368], crocus: [24, 27, 376, 380], planet: [8, 80, 386, 411],
    palette: [16, 70, 390, 387], candy: [19, 98, 381, 399],
  },
};

/** How wide a line of text is, and its outlines. `size` and the result are in pixels. */
function set(text, font, size, tracking = 0) {
  const { glyphs, kern } = fonts[font];
  const scale = size / 1000;
  let x = 0;
  let art = "";
  [...text].forEach((letter, index, letters) => {
    const [advance, d] = glyphs[letter];
    if (d) art += `<path transform="translate(${Math.round(x)})" d="${d}"/>`;
    const next = letters[index + 1];
    x += advance + (next ? (kern[letter + next] ?? 0) + tracking * 1000 : 0);
  });
  return { width: x * scale, art: `<g transform="scale(${Math.round(scale * 1e5) / 1e5})">${art}</g>` };
}

/** A line of text on the baseline y. `anchor` is 0 at its start, 0.5 in its middle. */
function words(text, { x, y, size, fill, font = "hello", tracking = font === "hello" ? -0.045 : 0, anchor = 0.5 }) {
  const line = set(text, font, size, tracking);
  return `<g fill="${fill}">${at(x - line.width * anchor, y, line.art)}</g>`;
}
const fit = (text, room, most, font = "hello", tracking = -0.045) =>
  Math.min(most, room / set(text, font, 1, tracking).width);

/** One of the cast in a box `size` wide with its corner at x, y. It drifts and its limbs swing. */
function character(name, { x, y, size, lean, pace, posed = false, index = 0 }) {
  const calm = library.cast[name];
  const pose = posed ? library.poses[name] : undefined;
  const turn = lean ?? pose?.lean ?? 0;
  const time = pace ?? (posed ? 2.6 : 4);
  const art =
    all(pose?.limbs ?? calm.limbs, limb) + all(calm.bodies, body) + face({ ...calm.face });
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size / 400)})" style="--pace:${time}s;--i:${index}"><g transform="translate(200 200) rotate(${turn})"><g class="${posed ? "leap" : "drift"}"><g transform="translate(-200 -200)">${art}</g></g></g></g>`;
}

/** The same, but `cx` and `cy` are the middle of the drawn shape and `tall` is its height. */
function centered(name, { cx, cy, tall, wide = Infinity, posed = true, ...more }) {
  const [left, top, right, bottom] = edges[posed ? "poses" : "cast"][name];
  const scale = Math.min(tall / (bottom - top), wide / (right - left));
  return character(name, {
    x: cx - ((left + right) / 2) * scale, y: cy - ((top + bottom) / 2) * scale,
    size: 400 * scale, posed, ...more,
  });
}

/** A small floating piece, `size` wide, with its middle at x, y. */
function piece([name, x, y, size, motion = "rock", color, turn = 0], index = 0) {
  const time = n(3.4 + ((index * 7) % 11) * 0.1);
  const start = n(-((index * 37) % 50) / 5);
  const reach = n(Math.min(12, 150 / size));
  const paint = color ? ` color="${color}"` : "";
  const art = color ? library.filler[name].replaceAll(`stroke="${sun}"`, `stroke="${color}"`) : library.filler[name];
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${n(size / 100)})"${paint}><g class="${motion}" style="--time:${time}s;--start:${start}s;--reach:${reach}px"><g transform="translate(-50 -50)">${art}</g></g></g>`;
}

const laurelWide = 21.6;

/** Two facts between two white branches, centered on cx, cy. `f` is its unit. */
function laurel(facts, { cx, cy, f, fill, small: labels = 1.16 }) {
  const [wide, tall] = [laurelWide * f, 12.4 * f];
  const branch = library.laurel
    .replace("<svg ", `<svg width="${n(tall * (62 / 156))}" height="${n(tall)}" overflow="visible" `)
    .replace(/ class="laurel-leaf" style="[^"]*"/g, "")
    .replace(' aria-hidden="true"', "");
  const rows = facts.map(([big, little]) => {
    const parts = big.length > 9 && big.includes(" ")
      ? [big.slice(0, big.lastIndexOf(" ")), big.slice(big.lastIndexOf(" ") + 1)] : [big];
    const size = Math.min(...parts.map((part) => fit(part, 9.7 * f, (parts.length > 1 ? 2.2 : 3.3) * f)));
    const label = labels * f;
    const lines = [""];
    const count = Math.ceil(set(little, "text", label).width / (10.2 * f));
    const goal = set(little, "text", label).width / count;
    for (const word of little.split(" ")) {
      const last = lines.at(-1);
      const next = last ? `${last} ${word}` : word;
      if (last && lines.length < count && set(next, "text", label).width > goal * 1.12) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    return { parts, size, lines, label, height: 0.72 * size + (parts.length - 1) * 0.92 * size + 0.42 * f + lines.length * 1.14 * label };
  });
  const gap = 1.05 * f;
  let y = cy - (rows.reduce((sum, row) => sum + row.height, 0) + gap * (rows.length - 1)) / 2;
  let art = "";
  for (const { parts, size, lines, label, height } of rows) {
    parts.forEach((part, index) => {
      art += words(part, { x: cx, y: y + 0.72 * size + index * 0.92 * size, size, fill });
    });
    const base = y + 0.72 * size + (parts.length - 1) * 0.92 * size + 0.42 * f;
    lines.forEach((line, index) => {
      art += words(line, { x: cx, y: base + label * (0.86 + index * 1.14), size: label, fill, font: "text" });
    });
    y += height + gap;
  }
  const [left, top] = [cx - wide / 2, cy - tall / 2];
  return `${at(left, top, branch)}<g transform="translate(${n(cx + wide / 2)} ${n(top)}) scale(-1 1)">${branch}</g>${art}`;
}

const motion = `
.drift{animation:drift calc(var(--pace)*1.3) calc(var(--pace)*var(--i)*-.7) ease-in-out infinite alternate}
.leap{animation:leap calc(var(--pace)*1.3) calc(var(--pace)*var(--i)*-.7) ease-in-out infinite alternate}
.limb,.limb-end{animation:swing var(--pace) calc(var(--pace)*(var(--phase) + 1)*-2) ease-in-out infinite alternate}
.limb-end{animation-delay:calc(var(--pace)*((var(--phase) + 1)*-2 + .35))}
.character-eye{transform-box:fill-box;transform-origin:center;animation:blink 6.4s calc(var(--i)*-1.3s) infinite}
.bob{animation:bob var(--time) var(--start) ease-in-out infinite alternate}
.rock{animation:rock var(--time) var(--start) ease-in-out infinite alternate}
@keyframes drift{from{transform:translateY(10.4px) rotate(-3deg)}to{transform:translateY(-10.4px) rotate(3deg)}}
@keyframes leap{from{transform:translateY(5.6px) rotate(-2.5deg)}to{transform:translateY(-5.6px) rotate(2.5deg)}}
@keyframes swing{from{transform:rotate(calc(var(--swing)*-1))}to{transform:rotate(var(--swing))}}
@keyframes blink{0%,95.5%,100%{transform:none}97.5%{transform:scaleY(.08)}}
@keyframes bob{from{transform:translateY(var(--reach))}to{transform:translateY(calc(var(--reach)*-1))}}
@keyframes rock{from{transform:translateY(calc(var(--reach)*.5)) rotate(-6deg)}to{transform:translateY(calc(var(--reach)*-.5)) rotate(6deg)}}
`;
const still = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";

/** Writes one picture. Colors that follow the theme are filled in here. */
function save(file, [width, height], label, art, { theme = "light", style = motion } = {}) {
  const { limb: limbs, sand } = themes[theme];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" role="img" aria-label="${label}"><style>${(style + still).replace(/\n/g, "")}</style>${art}</svg>`
    .replaceAll("var(--limb)", limbs)
    .replaceAll("var(--sand)", sand)
    .replace(/ data-eyes="true"/g, "")
    .replace(/ class="f-[a-z]+"( style="[^"]*")?/g, "");
  writeFileSync(join(out, `${file}.svg`), svg);
}

/* ---- The hello ---- */

/* Where everyone floats, copied from the site: distance from the outer edge, from the top, and
   width, in hundredths of the group. Then the lean and the pace. */
const crowd = {
  left: [["puzzle", 9.5, 2, 45, -9, 4.4], ["pill", 61, 16.6, 34, 8, 3.5], ["mic", -2.5, 39, 43, 7, 4], ["paw", 47, 51, 41, -10, 3.7], ["palette", 11, 76, 38, -8, 4.2]],
  right: [["planet", 5.5, 2, 44, -6, 4.7], ["glasses", 53, 14.5, 41, 5, 3.9], ["pear", 5.5, 38, 43, 9, 4.4], ["drop", 55, 49.6, 37, -9, 3.7], ["crocus", 12, 76, 37, 8, 4.5], ["candy", 58.5, 84.3, 28, -12, 3.3]],
};
const sand = "var(--sand)";
const scatter = {
  left: [["banana", 66.7, 6.6, 17, "rock"], ["cursor", 86.5, 4.2, 15, "bob"], ["lollipop", 5.7, 10.1, 13, "rock"], ["wave", 9.1, 36.3, 11, "bob"], ["pulse", 58.3, 40.8, 13, "bob"], ["pin", 47.6, 54.7, 12, "bob"], ["cards", 89.2, 65.2, 12, "rock"], ["leaf", 91, 97.9, 12, "rock"], ["plaster", 10.1, 100.3, 13, "rock"], ["roller", 62.4, 120, 17, "rock"], ["butterfly", 86.3, 115.4, 15, "rock"], ["dot", 48.5, 69, 4.5, "", rose], ["sprinkle", 75.4, 61.9, 5, "", teal, 35], ["plus", 5.3, 114.7, 5, "", sand], ["ring", 19.5, 1.5, 5, "", violet], ["squiggle", 32.4, 90, 9, "", sky, -12], ["dot", 92, 44.2, 3.5, "", sand], ["sprinkle", 36.5, 0.3, 4.5, "", rose, 70], ["dot", 4, 50.1, 4, "", sun], ["plus", 48.2, 2.5, 4.5, "", sand], ["ring", 57.9, 25.7, 4.5, "", sun], ["dot", 70.2, 105.4, 3.5, "", coral], ["plus", 82.1, 16.3, 4.5, "", sand], ["sprinkle", 51.3, 128.3, 5, "", sky, 20], ["dot", 52.9, 13.6, 4, "", violet], ["ring", 61.7, 58.3, 5, "", sand], ["dot", 92.8, 79.8, 3.5, "", sun], ["sprinkle", 74.4, 127.8, 5, "", leaf, -30], ["plus", 44, 94.8, 5, "", sand], ["dot", 6, 127.4, 4, "", teal], ["squiggle", 88.4, 129.2, 10, "", sun, 10], ["sprinkle", 41.8, 80.2, 5, "", violet, 50]],
  right: [["satellite", 67.8, 13.8, 19, "rock"], ["moon", 87.9, 5.6, 13, "rock"], ["key", 6.6, 49.2, 11, "rock"], ["voice", 44, 54.9, 12, "bob"], ["tomato", 89.9, 65.5, 11, "bob"], ["serum", 54.1, 71.4, 14, "rock"], ["suds", 92, 93.9, 12, "bob"], ["chili", 11.3, 99, 13, "rock"], ["katori", 7.2, 123.6, 14.5, "bob"], ["carrot", 49.9, 94.6, 15, "rock"], ["tube", 52.5, 125, 14, "rock"], ["jellybean", 91.7, 107.8, 12, "rock"], ["dot", 61, 22.7, 4.5, "", sand], ["plus", 65.1, -0.1, 5, "", violet], ["sprinkle", 51, 0.2, 5, "", leaf, 30], ["dot", 32.4, 46.9, 4, "", sand], ["squiggle", 37.5, 5.6, 9, "", orange, 14], ["ring", 4.3, 91.4, 5, "", leaf], ["sprinkle", 3.4, 7.4, 4.5, "", sand, 60], ["sprinkle", 23.9, 0.6, 4.5, "", sun, -35], ["dot", 34.8, -1.6, 3.5, "", sky], ["dot", 92.3, 19.4, 4, "", sand], ["plus", 55.3, 50.5, 4.5, "", rose], ["ring", 68.1, 105.2, 4.5, "", violet], ["plus", 47.3, 42.1, 4, "", sand], ["dot", 78, -0.3, 4, "", coral], ["sprinkle", 64.3, 64.9, 4.5, "", sun, 45], ["dot", 12.7, 61.4, 4, "", sand], ["plus", 10.9, 0.6, 5, "", sky], ["sprinkle", 4.3, 27.8, 4.5, "", rose, -20], ["squiggle", 91.6, 127.6, 9, "", teal, -10], ["dot", 53.9, 109.6, 3.5, "", sand], ["dot", 76.2, 57.3, 4, "", sand]],
};
const pebbles = {
  left: [[47, 26, 34, 12], [70, 62, 32, 80], [27, 96, 34, 200]],
  right: [[47, 28, 34, 40], [28, 62, 36, 130], [66, 102, 32, 250]],
};
const pebble = "M52 3C78 1 98 20 97 49C96 78 80 98 51 97C22 96 2 80 4 50C6 22 26 5 52 3Z";

function hello(theme) {
  const { ink, pebble: pale } = themes[theme];
  const [width, height, group, top] = [880, 372, 266, 12];
  const unit = group / 100;
  let [back, bits, front] = ["", "", ""];
  for (const side of ["left", "right"]) {
    const from = (edge) => (side === "left" ? 8 + edge * unit : width - 8 - edge * unit);
    for (const [edge, y, size, turn] of pebbles[side])
      back += `<path fill="${pale}" transform="translate(${n(from(edge))} ${n(top + y * unit)}) rotate(${turn}) scale(${n((size * unit) / 100)}) translate(-50 -50)" d="${pebble}"/>`;
    scatter[side].forEach(([name, edge, y, size, ...rest], index) => {
      bits += piece([name, from(edge), top + y * unit, size * unit, ...rest], index);
    });
    crowd[side].forEach(([name, edge, y, size, lean, pace], index) => {
      const box = size * unit;
      front += character(name, {
        x: side === "left" ? from(edge) : from(edge) - box,
        y: top + (y * 1.24 * unit), size: box, lean, pace, index,
      });
    });
  }
  const line = { x: width / 2, fill: ink, size: 98 };
  save(`hello-${theme}`, [width, height], "Hi, I’m Rishit.",
    back + bits + front + words("Hi, I’m", { ...line, y: 170 }) + words("Rishit.", { ...line, y: 266 }), { theme });

  /* On a phone, four of them in a row above the hello. */
  const row = [["puzzle", -9, 4.4], ["pear", 9, 4.4], ["drop", -9, 3.7], ["planet", -6, 4.7]];
  const art = row.map(([name, lean, pace], index) =>
    character(name, { x: 11 + index * 106, y: 14, size: 100, lean, pace, index })).join("");
  save(`hello-${theme}-phone`, [440, 212], "Hi, I’m Rishit.",
    art + words("Hi, I’m Rishit.", { x: 220, y: 194, size: fit("Hi, I’m Rishit.", 412, 80), fill: ink }), { theme });
}

/* ---- The worlds ---- */

const ground = (width, height, fill, round) =>
  `<rect width="${width}" height="${height}" rx="${round}" fill="${fill}"/>`;

function world({ file, name, who, facts, big }) {
  const [bg, ink] = library.paint[who];
  const label = `${name}. ${facts.map((fact) => fact.join(" ")).join(". ")}.`;
  const size = fit(name, 470, 140);
  const column = 602;
  const cap = 0.7 * size;
  const f = 13;
  const rest = 340 - cap - 12.4 * f;
  /* A letter that hangs below the line needs more air under it, taken from above and below. */
  const more = /[gpqy]/.test(name) ? Math.max(0, 0.21 * size + 10 - rest * 0.34) / 2 : 0;
  const spots = [[404, 246, 62], [802, 236, 62], [770, 298, 46]];
  const paint = (item, spot, index) =>
    piece([[item].flat()[0], ...spot, index % 2 ? "bob" : "rock", [item].flat()[1]], index + 1);
  const white = ([bit, x, y, wide, turn = 0]) => piece([bit, x, y, wide, "", "#fff", turn]);
  save(file, [880, 340], label, [
    ground(880, 340, bg, 20),
    ...big.map((item, index) => paint(item, spots[index], index)),
    ...[["ring", 25, 26, 12], ["plus", 340, 32, 14], ["dot", 25, 315, 9], ["sprinkle", 352, 306, 14, 35],
      ["dot", 850, 166, 9], ["plus", 850, 306, 14]].map(white),
    centered(who, { cx: 186, cy: 170, tall: 284, wide: 296 }),
    words(name, { x: column, y: rest * 0.36 - more + cap, size, fill: ink }),
    laurel(facts, { cx: column, cy: rest * 0.7 + cap + more + 6.2 * f, f, fill: ink }),
  ].join(""));

  const title = fit(name, 384, 104);
  const spot = [[322, 378, 44], [40, 138, 38], [398, 378, 34]];
  save(`${file}-phone`, [440, 416], label, [
    ground(440, 416, bg, 22),
    ...big.map((item, index) => paint(item, spot[index], index)),
    ...[["ring", 24, 390, 11], ["plus", 246, 140, 12], ["dot", 416, 148, 9], ["sprinkle", 238, 386, 12, 35]].map(white),
    words(name, { x: 220, y: 66 + 0.35 * title, size: title, fill: ink }),
    centered(who, { cx: 112, cy: 262, tall: 226, wide: 190 }),
    laurel(facts, { cx: 325, cy: 258, f: 9.7, fill: ink, small: 1.32 }),
  ].join(""));
}

/* Three to a row at a third of the width each. The gaps are part of the pictures, so the row is
   exactly as wide as the big worlds: 280 + 20 + 280 + 20 + 280. */
function littleWorld({ file, name, who, big: [item, ...spot], bits }, index) {
  const [bg, ink] = library.paint[who];
  save(file, [880 / 3, 310], name, at((index % 3) * (20 / 3), 0, [
    ground(280, 290, bg, 20),
    piece([item, ...spot, "rock"], index),
    ...bits.map(([bit, x, y, wide]) => piece([bit, x, y, wide, "", "#fff"])),
    centered(who, { cx: 140, cy: 114, tall: 166, wide: 180, index }),
    words(name, { x: 140, y: 256, size: fit(name, 236, 46), fill: ink }),
  ].join("")));
}

/* ---- What I work with ---- */

const logo = (name, cx, cy, size, fill) => {
  const [box, art] = logos[name];
  return `<g color="${fill}" fill="currentColor" transform="translate(${n(cx - size / 2)} ${n(cy - size / 2)}) scale(${n(size / box * 1000) / 1000})">${art}</g>`;
};

const orbitMotion = `
.turn{animation:turn var(--time) linear infinite}.back{animation:turn var(--time) linear infinite reverse}
@keyframes turn{to{transform:rotate(360deg)}}
`;

/** The planet with every skill going around it. Neighboring rings turn opposite ways, and these
    sizes keep every name clear of the others all the way around. */
function orbit(phone) {
  const [, night] = library.paint.planet;
  const every = Object.values(skills).flat();
  const pick = (names) => names.map((name) => every.find(([skill]) => skill === name));
  const { width, height, cy, coin, size, tall, rings } = phone
    ? { width: 440, height: 660, cy: 320, coin: 20, size: 14, tall: 88, rings: [[98, 158, 100, pick(phoneSkills.ai)], [170, 272, 170, pick(phoneSkills.rest)]] }
    : { width: 880, height: 680, cy: 330, coin: 22, size: 15.5, tall: 96, rings: [[190, 120, 90, skills.languages], [285, 198, 130, skills.ai], [381, 276, 180, skills.rest]] };
  const cx = width / 2;
  const dust = [["ring", 30, 32, 12], ["plus", width - 34, 38, 14], ["dot", 32, height - 36, 9], ["dot", width - 34, height - 90, 9], ["ring", width - 32, height - 34, 11]];
  let art = ground(width, height, night, phone ? 22 : 20) + dust.map(([bit, x, y, wide]) => piece([bit, x, y, wide, "", "#fff"])).join("");
  for (const [rx, ry] of rings)
    art += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.5"/>`;
  art += centered("planet", { cx, cy, tall, posed: false });
  rings.forEach(([rx, ry, time, list], ring) => {
    const flat = ry / rx;
    const [there, back] = ring % 2 ? ["back", "turn"] : ["turn", "back"];
    list.forEach(([name, who, mark = name], index) => {
      const [fill, on] = library.paint[who];
      const start = n((360 / list.length) * index + ring * 24);
      /* Turn inside a squashed circle, then undo the turn and the squash so the coin stays upright. */
      art += `<g transform="translate(${cx} ${cy}) scale(1 ${n(flat * 1000) / 1000}) rotate(${start})" style="--time:${time}s"><g class="${there}"><g transform="translate(${rx} 0)"><g class="${back}"><g transform="rotate(${-start}) scale(1 ${n(1000 / flat) / 1000})">`
        + `<circle r="${coin}" fill="${fill}"/>${logo(mark, 0, 0, coin * 1.16, on)}${words(name, { x: 0, y: coin + size * 1.05, size, fill: "#fff", font: "text" })}`
        + `</g></g></g></g></g>`;
    });
  });
  const label = `What I work with: ${rings.flatMap(([, , , list]) => list.map(([name]) => name)).join(", ")}.`;
  save(`skills${phone ? "-phone" : ""}`, [width, height], label, art, { theme: "dark", style: motion + orbitMotion });
}

/** One row for each skill, with the characters of the projects that use it. */
function usedIn(theme, phone) {
  const { ink } = themes[theme];
  const line = theme === "dark" ? "rgb(255 255 255 / 13%)" : "rgb(17 17 17 / 11%)";
  const [width, tall, columns] = phone ? [440, 54, 1] : [880, 58, 2];
  const rows = Math.ceil(used.length / columns);
  const cast = [...new Set(used.flatMap(([, , who]) => who))];
  let art = `<defs>${cast.map((who, index) => `<g id="${who}">${centered(who, { cx: 0, cy: 0, tall: 34, wide: 32, posed: false, index })}</g>`).join("")}</defs>`;
  used.forEach(([name, mark, who], index) => {
    const [column, row] = [Math.floor(index / rows), index % rows];
    const x = column * 452;
    const y = 2 + (row + 0.5) * tall;
    if (row) art += `<path d="M${x} ${y - tall / 2}h${phone ? 440 : 428}" stroke="${line}" stroke-width="1.5"/>`;
    art += logo(mark, x + 17, y, 24, ink) + words(name, { x: x + 42, y: y + 6, size: 17.5, fill: ink, font: "text", anchor: 0 });
    const [from, step] = phone ? [198, 30] : [column ? 204 : 176, 33];
    who.forEach((one, place) => { art += `<use href="#${one}" x="${x + from + place * step}" y="${y}"/>`; });
  });
  const names = Object.fromEntries([...worlds, ...small].map(({ who, name }) => [who, name]));
  const label = used.map(([name, , who]) => `${name}: ${who.map((one) => names[one]).join(", ")}`).join(". ") + ".";
  save(`used-${theme}${phone ? "-phone" : ""}`, [width, rows * tall + 4], label, art, { theme });
}

/* ---- About ---- */

function about() {
  const [bg, ink] = library.paint.initial;
  const label = "I build software for the parts of care that happen outside the exam room.";
  const claim = (lines, x, y, size, anchor) => lines.map((line, index) =>
    words(line, { x, y: y + index * size * 1.02, size, fill: ink, anchor, tracking: -0.04 })).join("");
  save("about", [880, 280], label, ground(880, 280, bg, 20)
    + piece(["pulse", 318, 58, 46, "bob"], 1) + piece(["plaster", 42, 230, 46, "rock"], 2)
    + piece(["ring", 40, 48, 13, "", "#fff"]) + piece(["plus", 326, 232, 14, "", "#fff"]) + piece(["dot", 846, 44, 10, "", "#fff"]) + piece(["sprinkle", 842, 236, 14, "", "#fff", 35])
    + centered("initial", { cx: 184, cy: 142, tall: 176, posed: false })
    + claim(["I build software for", "the parts of care that", "happen outside", "the exam room."], 376, 83, 49, 0));
  save("about-phone", [440, 430], label, ground(440, 430, bg, 22)
    + piece(["pulse", 372, 66, 44, "bob"], 1) + piece(["plaster", 70, 164, 44, "rock"], 2)
    + piece(["ring", 66, 60, 12, "", "#fff"]) + piece(["dot", 376, 172, 10, "", "#fff"])
    + centered("initial", { cx: 220, cy: 118, tall: 160, posed: false })
    + claim(["I build software for", "the parts of care that", "happen outside", "the exam room."], 220, 256, 43, 0.5));
}

/* ---- The end: a lightbulb leaning on the question mark, from components/bulb.tsx ---- */

const bulbMotion = `
.sway{animation:sway 4.5s ease-in-out infinite alternate}
.open{animation:open 8s step-end infinite}.wink{opacity:0;animation:wink 8s step-end infinite}
.brow{animation:brow 8s ease-in-out infinite}
@keyframes sway{from{transform:rotate(-1.4deg)}to{transform:rotate(1.4deg)}}
@keyframes open{0%{opacity:1}70%{opacity:0}79%{opacity:1}}
@keyframes wink{0%{opacity:0}70%{opacity:1}79%{opacity:0}}
@keyframes brow{0%,52%,59%,66%,100%{transform:none}55.5%,62.5%{transform:translateY(-9px)}}
`;
const bulb = (() => {
  const dark = "#1d1c1f";
  const pen = (d, width, more = "") => `<path d="${d}" fill="none" stroke="${dark}" stroke-width="${width}" stroke-linecap="round"${more}/>`;
  const eye = (x) => `<path d="M${x} 148A11.5 15 0 1 0 ${x + 22} 148Z" fill="${dark}"/><circle cx="${x + 15}" cy="153" r="3.8" fill="#fff"/>`;
  return limb({ from: [250, 304], bend: [258, 340], to: [254, 362.5], by: 0, boot: violet, toe: -1 })
    + limb({ from: [222, 308], bend: [222, 346], to: [288, 356], by: 0, boot: violet, toe: -1 })
    + `<g transform="translate(62 284)"><g class="sway"><g transform="translate(-62 -284)">`
    + `<path d="M168 226Q112 232 104 262Q98 276 56 274" fill="none" stroke="var(--limb)" stroke-width="20" stroke-linecap="round"/>`
    + limb({ from: [266, 220], bend: [404, 196], to: [270, 78], by: 0 })
    + `<g transform="rotate(-13 230 290)">`
    + `<path d="M230 18V-7M303 41L318 21M352 104L375 95M157 41L142 21M108 104L85 95" fill="none" stroke="${sun}" stroke-width="13" stroke-linecap="round"/>`
    + `<path d="M212 306H248L240 324H220Z" fill="#6f7488"/><rect x="188" y="254" width="84" height="56" rx="13" fill="#c9cede"/>`
    + `<path d="M262 254A13 13 0 0 1 272 267V297A13 13 0 0 1 259 310H236A26 26 0 0 0 262 284Z" fill="#a3a9bd"/>`
    + `<path d="M188 274L272 268M188 294L272 288" stroke="#8d93a8" stroke-width="6"/>`
    + body({ fill: "#ffdb45", shade: "#f3b32b", d: "M230 44A104 104 0 0 1 334 148C334 200 290 212 284 262H176C170 212 126 200 126 148A104 104 0 0 1 230 44Z" })
    + `<path d="M150 134A74 74 0 0 1 190 78" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`
    + `<g fill="#ff3f62" opacity="0.3"><ellipse cx="172" cy="178" rx="14" ry="8.5"/><ellipse cx="276" cy="178" rx="14" ry="8.5"/></g>`
    + pen("M174 122Q190 106 208 114", 8, ' class="brow"') + pen("M242 130Q256 124 270 129", 8)
    + eye(181) + pen("M175 149Q191 142 208 147", 7)
    + `<g class="open">${eye(243)}${pen("M238 147Q255 142 271 149", 7)}</g>` + pen("M240 158Q254 144 269 158", 8, ' class="wink"')
    + pen("M202 187Q228 208 250 184M244 180Q251 182 255 188", 7.5)
    + `</g></g></g></g>`;
})();

function goodbye(theme) {
  const { ink } = themes[theme];
  const draw = (file, [width, height], lines, size, base) => {
    const step = size * 1.04;
    const last = set(lines.at(-1), "heading", size, -0.04).width;
    const unit = 0.0068 * size;
    /* The text and the bulb together sit in the middle. */
    const wide = last - 0.22 * size + (404 - 62) * unit;
    const x = (width - wide) / 2;
    const y = base + (lines.length - 1) * step;
    const art = lines.map((line, index) =>
      words(line, { x, y: base + index * step, size, fill: ink, font: "heading", tracking: -0.04, anchor: 0 })).join("");
    const spot = `<g transform="translate(${n(x + last - 0.22 * size - 62 * unit)} ${n(y - 390 * unit)}) scale(${n(unit)})">${bulb}</g>`;
    save(file, [width, height], "Have a role, a project, or a half-formed idea?", art + spot, { theme, style: bulbMotion });
  };
  draw(`idea-${theme}`, [880, 196], ["Have a role, a project,", "or a half-formed idea?"], 58, 118);
  draw(`idea-${theme}-phone`, [440, 172], ["Have a role,", "a project, or a", "half-formed idea?"], 42, 60);
}

/* ---- Buttons ---- */

function button(file, label, theme) {
  const { ink, paper } = themes[theme];
  const width = Math.ceil(set(label, "text", 15.2).width + 40);
  save(`${file}-${theme}`, [width, 44], label,
    ground(width, 44, ink, 11.2) + words(label, { x: width / 2, y: 27.3, size: 15.2, fill: paper, font: "text" }), { theme, style: "" });
}

mkdirSync(out, { recursive: true });
for (const theme of ["light", "dark"]) {
  hello(theme);
  goodbye(theme);
  button("see-my-work", "See my work", theme);
  button("lets-talk", "Let’s Talk", theme);
}
worlds.forEach(world);
small.forEach(littleWorld);
about();
orbit(false);
orbit(true);
for (const theme of ["light", "dark"]) {
  usedIn(theme, false);
  usedIn(theme, true);
}
