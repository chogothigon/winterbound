#!/usr/bin/env node
// Original WinterBound branding, drawn entirely in code (no third-party artwork, fonts or photos).
// Palette: pine green, cranberry, parchment, brass, snow white. Pixel art, nearest-neighbour scaling only.
// Outputs (run: node tools/Build-Branding.mjs [--check]):
// Title-screen art lives in the small resource pack resourcepacks/winterbound_title/ (ordered above the
// inherited ChristmasPack, which would otherwise win the edition line and panorama; see ADR-048):
//   .../textures/gui/title/minecraft.png   title-screen wordmark (vanilla 256x64 logo slot)
//   .../textures/gui/title/edition.png     "CHRISTMAS EDITION" ribbon (vanilla 128x16 slot)
//   .../textures/gui/title/background/panorama_0..5.png   title-screen panorama (snowy valley at night)
//   resourcepacks/winterbound_title/pack.png               pack icon (the emblem)
//   kubejs/assets/loadingbackgrounds/textures/gui/backgrounds/winterbound_village.png   loading background
//   branding/winterbound_emblem_32.png, _128.png               star-and-pine emblem (icon, documentation)
//   branding/winterbound_logo.png                              transparent wordmark for documentation
//   branding/winterbound_menu_village.png                      menu/loading scene (same art as the background)
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const C = {
  pine: [28, 74, 52], pineDark: [16, 46, 34], pineLight: [52, 108, 74],
  cranberry: [150, 32, 48], cranberryDark: [96, 18, 32],
  parchment: [236, 222, 190], brass: [196, 156, 72], brassDark: [132, 98, 40],
  snow: [244, 248, 252], snowShade: [196, 212, 230], ink: [24, 22, 30],
  skyTop: [14, 20, 44], skyMid: [38, 40, 84], skyLow: [92, 70, 112], window: [255, 196, 96], windowGlow: [210, 140, 60], wood: [92, 60, 40], woodDark: [62, 40, 28]
}

class Img {
  constructor(w, h) { this.w = w; this.h = h; this.d = Buffer.alloc(w * h * 4) }
  set(x, y, c, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a }
  get(x, y) { const i = (y * this.w + x) * 4; return this.d[i + 3] ? [this.d[i], this.d[i + 1], this.d[i + 2]] : null }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c) }
  scale(k) { const o = new Img(this.w * k, this.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = ((y / k | 0) * this.w + (x / k | 0)) * 4; this.d.copy(o.d, (y * o.w + x) * 4, i, i + 4) } return o }
  png() {
    const raw = Buffer.alloc(this.h * (1 + this.w * 4))
    for (let y = 0; y < this.h; y++) { raw[y * (1 + this.w * 4)] = 0; this.d.copy(raw, y * (1 + this.w * 4) + 1, y * this.w * 4, (y + 1) * this.w * 4) }
    const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
    const crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
    const chunk = (t, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(t), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) }
    const ih = Buffer.alloc(13); ih.writeUInt32BE(this.w, 0); ih.writeUInt32BE(this.h, 4); ih[8] = 8; ih[9] = 6
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
  }
}

// 5x7 original block capitals (only the letters we need).
const GLYPH = {
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'], I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
}
const textMask = (text, k, gap, ky) => {
  ky = ky || k
  const w = text.length * (5 * k + gap) - gap, h = 7 * ky
  const m = Array.from({ length: h }, () => new Array(w).fill(0))
  ;[...text].forEach((ch, n) => GLYPH[ch].forEach((row, y) => [...row].forEach((b, x) => { if (b === '1') for (let j = 0; j < ky; j++) for (let i = 0; i < k; i++) m[y * ky + j][n * (5 * k + gap) + x * k + i] = 1 })))
  return { m, w, h }
}
// Draw a mask with fill, bevel, outline, drop shadow and a snow cap on the upper edges.
const drawWord = (img, mask, ox, oy, fill, light, outline, shadow) => {
  const at = (x, y) => y >= 0 && y < mask.h && x >= 0 && x < mask.w && mask.m[y][x]
  for (let y = -2; y <= mask.h + 2; y++) for (let x = -2; x <= mask.w + 2; x++) if (!at(x, y)) {
    let near = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(x + i, y + j)) near = true
    if (near) img.set(ox + x, oy + y, outline)
  }
  for (let y = 0; y < mask.h; y++) for (let x = 0; x < mask.w; x++) if (at(x, y) && !at(x, y + 1) && !at(x, y + 2)) { img.set(ox + x, oy + y + 2, shadow); img.set(ox + x, oy + y + 3, shadow) }
  for (let y = 0; y < mask.h; y++) for (let x = 0; x < mask.w; x++) if (at(x, y)) img.set(ox + x, oy + y, y < mask.h * 0.45 ? light : fill)
  for (let x = 0; x < mask.w; x++) for (let y = 0; y < mask.h; y++) if (at(x, y)) { if (!at(x, y - 1)) { img.set(ox + x, oy + y - 1, C.snow); if ((x * 7) % 5 === 0) img.set(ox + x, oy + y - 2, C.snow) } break }
}

const star = (img, cx, cy, r, c, glow) => {
  for (let i = -r; i <= r; i++) { img.set(cx + i, cy, c); img.set(cx, cy + i, c) }
  for (let i = -(r >> 1); i <= r >> 1; i++) { img.set(cx + i, cy + i, glow || c); img.set(cx + i, cy - i, glow || c) }
  img.set(cx, cy, C.snow)
}
const pine = (img, cx, base, h, c, snow) => {
  for (let y = 0; y < h; y++) {
    const tier = y % Math.max(3, h / 4 | 0), half = Math.max(1, ((y / h) * h * 0.45 | 0) - tier)
    for (let x = -half; x <= half; x++) img.set(cx + x, base - h + y, c)
    if (snow && tier === 0) for (let x = -half; x <= half; x++) if ((x + y) % 3) img.set(cx + x, base - h + y, C.snow)
  }
  img.rect(cx - 1, base, 3, Math.max(2, h / 8 | 0), C.woodDark)
}

// ---- Emblem: brass star above a snowy pine, inside a cranberry ring.
const emblem = () => {
  const e = new Img(32, 32)
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 15.5); if (d < 15.5 && d >= 13.5) e.set(x, y, C.cranberry); else if (d < 13.5) e.set(x, y, d > 12.5 ? C.cranberryDark : C.skyTop) }
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (e.get(x, y) && Math.hypot(x - 15.5, y - 15.5) < 12.5 && y > 21) e.set(x, y, y > 22 ? C.snow : C.snowShade)
  pine(e, 16, 23, 13, C.pine, true)
  star(e, 16, 7, 3, C.brass, C.brassDark)
  return e
}

// ---- Wordmark in the vanilla 256x64 logo slot (drawn area 256x44).
const logo = () => {
  const img = new Img(256, 64)
  const word = textMask('WINTERBOUND', 4, 3, 4)
  drawWord(img, word, (256 - word.w) >> 1, 9, C.cranberry, C.parchment, C.pineDark, C.ink)
  star(img, (256 - word.w >> 1) + 5 * 4 + 3 + 10, 4, 3, C.brass, C.brassDark)
  return img
}
const edition = () => {
  const img = new Img(128, 16)
  const t = textMask('CHRISTMAS EDITION', 1, 1)
  img.rect((128 - t.w >> 1) - 4, 2, t.w + 8, 11, C.cranberry)
  img.rect((128 - t.w >> 1) - 4, 12, t.w + 8, 1, C.cranberryDark)
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.m[y][x]) img.set((128 - t.w >> 1) + x, 4 + y, C.parchment)
  return img
}

// ---- A snowy village at dusk (original procedural scene), 427x240 then scaled 3x.
let seed = 20261225
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff }
const village = () => {
  const W = 427, H = 240, img = new Img(W, H)
  const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
  for (let y = 0; y < H; y++) { const t = y / (H * 0.7); const c = t < 0.6 ? lerp(C.skyTop, C.skyMid, t / 0.6) : lerp(C.skyMid, C.skyLow, Math.min(1, (t - 0.6) / 0.4)); for (let x = 0; x < W; x++) img.set(x, y, c) }
  for (let i = 0; i < 160; i++) img.set(rnd() * W, rnd() * H * 0.55, rnd() < 0.2 ? C.snow : C.snowShade)
  star(img, 300, 34, 5, C.brass, C.parchment)
  for (let i = 0; i < 18; i++) img.set(300 + (rnd() - 0.5) * 18, 34 + (rnd() - 0.5) * 18, C.parchment)
  const ridge = (base, amp, freq, c, snowy) => { for (let x = 0; x < W; x++) { const h = base + Math.sin(x * freq) * amp + Math.sin(x * freq * 2.7 + 1) * amp * 0.4; for (let y = h | 0; y < H; y++) img.set(x, y, c); if (snowy) { img.set(x, h, C.snowShade); img.set(x, h + 1, C.snowShade) } } }
  ridge(130, 14, 0.018, [40, 50, 86], true)
  ridge(152, 10, 0.026, [30, 40, 70], true)
  for (let i = 0; i < 40; i++) pine(img, rnd() * W, 168 + rnd() * 8, 14 + rnd() * 10, C.pineDark, true)
  for (let y = 176; y < H; y++) for (let x = 0; x < W; x++) img.set(x, y, y < 180 ? C.snowShade : ((x + y) % 11 ? C.snow : C.snowShade))
  const cottage = (x, w, h) => {
    const base = 186
    img.rect(x, base - h, w, h, C.wood); img.rect(x, base - 2, w, 2, C.woodDark)
    for (let r = 0; r <= w / 2 + 2; r++) { img.rect(x - 2 + r, base - h - r, w + 4 - 2 * r, 1, r < 3 ? C.snow : C.snowShade) }
    for (let wx = x + 3; wx + 4 < x + w - 2; wx += 8) { img.rect(wx, base - h + 4, 4, 4, C.window); img.rect(wx, base - h + 8, 4, 1, C.windowGlow) }
    img.rect(x + (w >> 1) - 2, base - 7, 4, 7, C.woodDark)
    img.rect(x + w - 6, base - h - w / 2 - 4, 3, 6, C.woodDark)
  }
  ;[[40, 30, 16], [96, 38, 20], [160, 26, 14], [232, 44, 22], [300, 30, 16], [356, 36, 18]].forEach(c => cottage(...c))
  const lights = [C.cranberry, C.brass, C.pineLight, C.snow]
  for (let x = 30; x < 400; x += 3) { const y = 158 + Math.round(Math.sin(x / 18) * 3); if (x % 9 === 0) img.set(x, y, lights[(x / 9 | 0) % 4]); else if (x % 3 === 0) img.set(x, y, C.ink) }
  pine(img, 205, 186, 40, C.pine, true)
  star(img, 205, 144, 2, C.brass)
  for (let i = 0; i < 14; i++) img.set(198 + rnd() * 14, 152 + rnd() * 30, lights[i % 4])
  for (let i = 0; i < 260; i++) img.set(rnd() * W, rnd() * H, C.snow)
  return img
}

// ---- Title-screen panorama: a seamless snowy valley at night around the camera (vanilla cube faces 0-3
// are the sides left to right, 4 is up, 5 is down). Drawn as a 512x128 strip with periodic terrain, then
// scaled 2x and cut into four 256x256 side faces whose horizon sits at the face centre.
const panorama = () => {
  seed = 20261201
  const W = 512, H = 128, img = new Img(W, H), TAU = Math.PI * 2
  const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
  const wave = (x, k, ph) => Math.sin(TAU * k * x / W + ph)
  for (let y = 0; y < H; y++) { const t = y / 64; const c = t < 0.7 ? lerp(C.skyTop, C.skyMid, t / 0.7) : lerp(C.skyMid, C.skyLow, Math.min(1, (t - 0.7) / 0.3)); for (let x = 0; x < W; x++) img.set(x, y, c) }
  for (let i = 0; i < 140; i++) img.set(rnd() * W, rnd() * 50, rnd() < 0.25 ? C.snow : C.snowShade)
  star(img, 64, 22, 4, C.brass, C.parchment)
  const ridge = (base, amp, k, ph, c) => { for (let x = 0; x < W; x++) { const h = base + wave(x, k, ph) * amp + wave(x, k * 3, ph * 2 + 1) * amp * 0.35; for (let y = Math.round(h); y < H; y++) img.set(x, y, c); img.set(x, Math.round(h), C.snowShade) } }
  ridge(50, 6, 3, 0.4, [40, 50, 86])
  ridge(57, 4, 5, 2.1, [30, 40, 70])
  const wrapPine = (x, base, h, c) => [-W, 0, W].forEach(o => pine(img, x + o, base, h, c, true))
  for (let i = 0; i < 70; i++) wrapPine(rnd() * W, 62 + rnd() * 3, 8 + rnd() * 8, C.pineDark)
  // Snowfield: a soft blue-grey shade near the horizon fading to white, with sparse sparkles (no stripes,
  // which the panorama projection turns into converging lines).
  for (let y = 64; y < H; y++) { const t = Math.min(1, (y - 64) / 28); const c = lerp(C.snowShade, C.snow, t); for (let x = 0; x < W; x++) img.set(x, y, c) }
  for (let i = 0; i < 90; i++) img.set(rnd() * W, 68 + rnd() * 60, C.snowShade)
  const cottage = (x, w, h, base) => {
    img.rect(x, base - h, w, h, C.wood); img.rect(x, base - 1, w, 1, C.woodDark)
    for (let r = 0; r <= w / 2 + 1; r++) img.rect(x - 1 + r, base - h - r, w + 2 - 2 * r, 1, r < 2 ? C.snow : C.snowShade)
    for (let wx = x + 2; wx + 3 < x + w - 1; wx += 6) { img.rect(wx, base - h + 3, 3, 3, C.window); img.rect(wx, base - h + 6, 3, 1, C.windowGlow) }
    img.rect(x + (w >> 1) - 1, base - 5, 3, 5, C.woodDark)
  }
  ;[[20, 18, 10, 70], [52, 22, 12, 71], [150, 16, 9, 69], [300, 24, 12, 72], [336, 16, 9, 70], [420, 20, 11, 71]].forEach(c => cottage(...c))
  pine(img, 98, 74, 26, C.pine, true); star(img, 98, 47, 2, C.brass)
  for (let i = 0; i < 12; i++) img.set(93 + rnd() * 10, 54 + rnd() * 18, [C.cranberry, C.brass, C.pineLight, C.snow][i % 4])
  for (let i = 0; i < 24; i++) wrapPine(rnd() * W, 84 + rnd() * 30, 10 + rnd() * 12, C.pine)
  for (let i = 0; i < 220; i++) img.set(rnd() * W, rnd() * H, C.snow)
  const big = img.scale(2), faces = []
  for (let f = 0; f < 4; f++) { const o = new Img(256, 256); for (let y = 0; y < 256; y++) big.d.copy(o.d, y * 256 * 4, (y * big.w + f * 256) * 4, (y * big.w + f * 256 + 256) * 4); faces.push(o) }
  const up = new Img(256, 256); up.rect(0, 0, 256, 256, C.skyTop)
  for (let i = 0; i < 90; i++) { const x = rnd() * 128 | 0, y = rnd() * 128 | 0, c = rnd() < 0.3 ? C.snow : C.snowShade; up.rect(x * 2, y * 2, 2, 2, c) }
  const down = new Img(256, 256)
  down.rect(0, 0, 256, 256, C.snow)
  for (let i = 0; i < 40; i++) down.rect((rnd() * 128 | 0) * 2, (rnd() * 128 | 0) * 2, 2, 2, C.snowShade)
  return [...faces, up, down]
}
const pano = panorama()

const outputs = {
  'resourcepacks/winterbound_title/assets/minecraft/textures/gui/title/minecraft.png': logo(),
  'resourcepacks/winterbound_title/assets/minecraft/textures/gui/title/edition.png': edition(),
  'kubejs/assets/loadingbackgrounds/textures/gui/backgrounds/winterbound_village.png': (seed = 20261225, village().scale(3)),
  'resourcepacks/winterbound_title/pack.png': emblem().scale(4),
  'branding/winterbound_emblem_32.png': emblem(),
  'branding/winterbound_emblem_128.png': emblem().scale(4),
  'branding/winterbound_logo.png': logo().scale(2),
  'branding/winterbound_menu_village.png': (seed = 20261225, village().scale(3)),
  ...Object.fromEntries(pano.map((img, i) => [`resourcepacks/winterbound_title/assets/minecraft/textures/gui/title/background/panorama_${i}.png`, img]))
}
const check = process.argv.includes('--check')
let drift = 0
for (const [f, img] of Object.entries(outputs)) {
  const data = img.png()
  if (fs.existsSync(f) && Buffer.compare(fs.readFileSync(f), data) === 0) continue
  drift++
  if (check) console.error('out of date: ' + f)
  else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data) }
}
if (check && drift) process.exit(1)
console.log(`${check ? 'checked' : 'wrote'} ${Object.keys(outputs).length} branding images${check ? '' : `, ${drift} changed`}`)
