// Fills an empty site with original demo artwork and projects, drawn by this script.
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { blocks } from "../src/lib/blocks";
import { db } from "./client.mjs";

type Art = (w: number, h: number, c: string[], r: () => number) => string;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const arts: Record<string, Art> = {
  rings: (w, h, c) => range(9).map((i) => `<circle cx="${w * 0.5}" cy="${h * 0.62}" r="${(9 - i) * w * 0.075}" fill="${c[1 + (i % (c.length - 1))]}"/>`).join(""),
  bars: (w, h, c, r) => range(16).map((i) => { const b = h * (0.15 + r() * 0.75); return `<rect x="${(i * w) / 16}" y="${h - b}" width="${w / 16 - 6}" height="${b}" fill="${c[1 + (i % (c.length - 1))]}"/>`; }).join(""),
  hills: (w, h, c, r) => `<circle cx="${w * 0.68}" cy="${h * 0.3}" r="${w * 0.14}" fill="${c[1]}"/>` + range(5).map((i) => { const y = h * (0.42 + i * 0.12); return `<path d="M0 ${y} C ${w * 0.25} ${y - h * 0.25 * r()}, ${w * 0.4} ${y + h * 0.1}, ${w * 0.6} ${y - h * 0.1} S ${w * 0.9} ${y - h * 0.2 * r()}, ${w} ${y} V ${h} H 0 Z" fill="${c[2 + (i % (c.length - 2))]}" fill-opacity="${0.6 + i * 0.1}"/>`; }).join(""),
  tiles: (w, h, c, r) => { const s = w / 6; return range(Math.ceil(h / s) * 6).map((i) => { const x = (i % 6) * s, y = Math.floor(i / 6) * s, f = c[1 + Math.floor(r() * (c.length - 1))]; return r() > 0.5 ? `<path d="M${x} ${y} h${s} a${s} ${s} 0 0 1 -${s} ${s} Z" fill="${f}"/>` : `<path d="M${x + s} ${y + s} h-${s} a${s} ${s} 0 0 1 ${s} -${s} Z" fill="${f}"/>`; }).join(""); },
  rays: (w, h, c) => range(36).map((i) => { const a = (i * Math.PI) / 18, b = a + Math.PI / 36, l = w + h; return `<path d="M${w / 2} ${h * 0.55} L${w / 2 + Math.cos(a) * l} ${h * 0.55 + Math.sin(a) * l} L${w / 2 + Math.cos(b) * l} ${h * 0.55 + Math.sin(b) * l} Z" fill="${c[1 + (i % (c.length - 1))]}"/>`; }).join("") + `<circle cx="${w / 2}" cy="${h * 0.55}" r="${w * 0.2}" fill="${c[0]}"/>`,
  waves: (w, h, c) => range(26).map((i) => { const y = (i * h) / 24; return `<path d="M-20 ${y} Q ${w * 0.25} ${y - 90 + i * 5} ${w * 0.5} ${y} T ${w + 20} ${y}" stroke="${c[1 + (i % (c.length - 1))]}" stroke-width="${4 + i * 0.8}" fill="none"/>`; }).join(""),
  dots: (w, h, c) => { const s = w / 14; return range(Math.ceil(h / s) * 14).map((i) => { const x = (i % 14) * s + s / 2, y = Math.floor(i / 14) * s + s / 2, d = Math.hypot(x - w * 0.55, y - h * 0.45) / w; return `<circle cx="${x}" cy="${y}" r="${Math.max(2, s * 0.55 * (1 - d * 1.2))}" fill="${c[1 + (i % (c.length - 1))]}"/>`; }).join(""); },
  sheets: (w, h, c, r) => range(7).map((i) => `<g transform="translate(${w * (0.1 + r() * 0.6)} ${h * (0.05 + r() * 0.65)}) rotate(${r() * 40 - 20})"><rect width="${w * 0.36}" height="${w * 0.5}" fill="${c[1 + (i % (c.length - 1))]}"/><rect x="${w * 0.03}" y="${w * 0.04}" width="${w * 0.2}" height="${w * 0.03}" fill="${c[0]}"/>${range(5).map((l) => `<rect x="${w * 0.03}" y="${w * (0.12 + l * 0.035)}" width="${w * (0.2 + r() * 0.1)}" height="${w * 0.01}" fill="${c[0]}"/>`).join("")}</g>`).join(""),
  orb: (w, h, c) => `<defs><radialGradient id="g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${c[1]}"/><stop offset=".55" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[0]}"/></radialGradient></defs><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.38}" fill="url(#g)"/>`,
  arch: (w, h, c) => range(6).map((i) => { const s = w * (0.46 - i * 0.07); return `<path d="M${w / 2 - s} ${h} V ${h * 0.5} a${s} ${s} 0 0 1 ${2 * s} 0 V ${h} Z" fill="${c[1 + (i % (c.length - 1))]}"/>`; }).join(""),
};

async function draw(kind: string, colors: string[], w: number, h: number, seed: number, alt: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${colors[0]}"/>${arts[kind](w, h, colors, rng(seed))}</svg>`;
  const name = `${randomUUID()}.webp`;
  const dir = process.env.UPLOAD_DIR ?? "./uploads";
  await mkdir(dir, { recursive: true });
  const info = await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(path.join(dir, name));
  return db.media.create({ data: { url: `/media/${name}`, alt, width: info.width, height: info.height } });
}

const demos: [string, string, string, string[], [number, number]][] = [
  ["Monsoon Radio", "Brand identity", "waves", ["#0b1d2a", "#7fd1e0", "#e9f4f2", "#2f6f87"], [1200, 1500]],
  ["Lalit Press", "Graphic design", "sheets", ["#d9d4c7", "#1a1a1a", "#c8321e", "#f7f4ec"], [1200, 1500]],
  ["Paper Kite", "Website", "tiles", ["#f1b9c4", "#a51f3d", "#fff3ee", "#e5662f"], [1400, 880]],
  ["Third Eye Optics", "Brand identity", "rings", ["#e8e8e6", "#111111", "#f4f4f2", "#8d8d8a"], [1400, 960]],
  ["Night Market", "Graphic design", "orb", ["#050505", "#ff8a3c", "#7a1206"], [1200, 1800]],
  ["Terai Grain", "Brand identity", "bars", ["#efe2c0", "#b0762a", "#5b3a14", "#dba94b"], [1300, 1300]],
  ["Ridge Line", "Website", "hills", ["#c9dbe6", "#f5efe2", "#6e93a8", "#35566b", "#142835"], [1200, 1500]],
  ["Marigold", "Guidelines", "rays", ["#f6a800", "#ffd35c", "#e2560c"], [1200, 1500]],
  ["Dot Dot", "Website", "dots", ["#000000", "#ffffff", "#b9ff4a"], [1200, 1520]],
  ["Courtyard", "Guidelines", "arch", ["#8f3f28", "#e9c9a6", "#b75a3a", "#4a1d12"], [1200, 1680]],
];

try {
  if ((await db.project.count()) > 0) {
    console.log("Projects already exist, so nothing was added.");
  } else {
    const covers: string[] = [];
    const ids = new Map<string, number>();
    for (const [i, [title, category, kind, colors, [w, h]]] of demos.entries()) {
      const slug = category.toLowerCase().replaceAll(" ", "-");
      if (!ids.has(category)) ids.set(category, (await db.category.upsert({ where: { slug }, create: { name: category, slug }, update: {} })).id);
      const cover = await draw(kind, colors, w, h, i * 97 + 11, `Demo cover for ${title}: abstract ${kind} pattern`);
      covers.push(cover.url);
      const kinds = Object.keys(arts).filter((k) => k !== kind);
      const gallery = [];
      for (const g of [0, 1, 2, 3]) gallery.push(await draw(g === 1 ? kind : kinds[(i * 3 + g) % kinds.length], [colors[(g + 1) % colors.length], ...colors.filter((_, x) => x !== (g + 1) % colors.length)], 1400, 1050, i * 31 + g * 7 + 5, `Demo picture ${g + 1} for ${title}`));
      await db.project.create({ data: {
        title, slug: title.toLowerCase().replaceAll(" ", "-"), summary: "Demo project. Replace this text, the title and the pictures with your own work in the admin panel.",
        body: "## The task\n\nDemo text. Describe what the client needed and why.\n\n## The result\n\nDemo text. Describe what you made and what changed.",
        year: 2026 - (i % 3), status: "PUBLISHED", featured: true, sortOrder: i + 1, coverId: cover.id, categoryId: ids.get(category), gallery: { create: gallery.map((m, n) => ({ mediaId: m.id, sortOrder: n })) },
      } });
    }
    const rooms = [await draw("arch", ["#d8d2c8", "#efeae1", "#b9b0a2", "#8d8374"], 1600, 1100, 3, "Demo picture: pale arches"), await draw("hills", ["#1b1b1b", "#e8e4da", "#3a3a3a", "#5c5c5c", "#262626"], 1600, 1100, 9, "Demo picture: dark hills")];
    const set = (key: string, value: object) => db.contentBlock.upsert({ where: { key }, create: { key, value }, update: {} });
    const services = blocks["home.services"].defaults;
    await set("home.services", { ...services, items: services.items.map((s, i) => ({ ...s, images: range(5).map((n) => covers[(i * 3 + n * 2) % covers.length]) })) });
    await set("about.story", { ...blocks["about.story"].defaults, images: rooms.map((m) => m.url) });
    await set("settings.site", { ...blocks["settings.site"].defaults, shareImage: covers[6] });
    console.log(`Added ${demos.length} demo projects.`);
  }
  if ((await db.entry.count()) > 0) {
    console.log("Books, articles, photographs or collabs already exist, so nothing was added.");
  } else {
    const media = await db.media.findMany({ where: { type: "IMAGE" }, orderBy: { id: "asc" }, take: 24 });
    const cover = (n: number) => media[n % Math.max(media.length, 1)]?.id ?? null;
    const text = "## A subheading\n\nDemo text. Replace it with your own in the admin panel.\n\nLeave an empty line to start a new paragraph.";
    const demo = (kind: "BOOK" | "ARTICLE" | "COLLAB", name: string, n: number, rest: { label: string; year?: number; date?: Date }) => ({
      kind, title: `Sample ${name} ${["one", "two", "three"][n]}`, slug: `sample-${name}-${["one", "two", "three"][n]}`, summary: `Demo ${name}. Replace this text and the picture in the admin panel.`, body: text, status: "PUBLISHED" as const, sortOrder: n + 1, ...rest,
    });
    await db.entry.createMany({ data: [
      ...range(3).map((n) => ({ ...demo("BOOK", "book", n, { label: "Sample publisher", year: 2026 - n }), coverId: cover(n * 5) })),
      ...range(3).map((n) => ({ ...demo("ARTICLE", "article", n, { label: "Sample magazine", date: new Date(Date.UTC(2026, 10 - n, 12)) }), coverId: cover(n * 5 + 2) })),
      ...range(3).map((n) => ({ ...demo("COLLAB", "collab", n, { label: "Sample partner", year: 2026 - n }), coverId: cover(n * 5 + 1) })),
      ...range(Math.min(media.length, 9)).map((n) => ({ kind: "PHOTO" as const, title: `Sample photograph ${n + 1}`, slug: randomUUID(), summary: "Demo caption.", body: "", label: "Sample place", year: 2026, status: "PUBLISHED" as const, sortOrder: n + 1, coverId: cover(n * 2 + 3) })),
    ] });
    console.log("Added demo books, articles, photographs and collabs.");
  }
} finally {
  await db.$disconnect();
}
