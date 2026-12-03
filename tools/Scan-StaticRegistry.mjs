// Static registry scan from JAR bytes, for authoring between client dumps.
// Usage: node tools/Scan-StaticRegistry.mjs [--mods <dir>] [--vanilla <jar>] [--out local/winterbound/registry-static.json]
// Items come from item models, advancements/biomes/dimensions from data packs, entities from en_us lang keys, and
// WinterBound items from the KubeJS startup scripts. This is presence by file evidence, weaker than /wbdev
// dumpregistries: Build-Questbook --check reports when it relied on it, and a client dump is still required before release.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const modsDir = arg('--mods', path.join(root, 'mods'))
const vanilla = arg('--vanilla', path.join(os.homedir(), 'curseforge/minecraft/Install/versions/1.20.1/1.20.1.jar'))
const out = arg('--out', path.join(root, 'local/winterbound/registry-static.json'))

function openZip(buf) {
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  if (eocd < 0) throw Error('Not a zip')
  const count = buf.readUInt16LE(eocd + 10), offset = buf.readUInt32LE(eocd + 16), entries = new Map()
  for (let i = 0, p = offset; i < count; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20)
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), local = buf.readUInt32LE(p + 42)
    entries.set(buf.toString('utf8', p + 46, p + 46 + nlen), { method, csize, local })
    p += 46 + nlen + xlen + clen
  }
  return {
    names: () => entries.keys(),
    text(name) {
      const e = entries.get(name); if (!e) return null
      const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28)
      const raw = buf.subarray(start, start + e.csize)
      return (e.method === 0 ? raw : zlib.inflateRawSync(raw)).toString('utf8').replace(/^﻿/, '')
    }
  }
}

const reg = { item: new Set(), advancement: new Set(), entity: new Set(), biome: new Set(), dimension: new Set(['minecraft:overworld', 'minecraft:the_nether', 'minecraft:the_end']) }
const jars = [vanilla, ...fs.readdirSync(modsDir).filter(f => f.endsWith('.jar')).map(f => path.join(modsDir, f))].filter(f => fs.existsSync(f))
for (const jar of jars) {
  let zip; try { zip = openZip(fs.readFileSync(jar)) } catch { continue }
  for (const n of zip.names()) {
    let m
    if ((m = /^assets\/([^/]+)\/models\/item\/(.+)\.json$/.exec(n))) reg.item.add(`${m[1]}:${m[2]}`)
    else if ((m = /^data\/([^/]+)\/advancements\/(.+)\.json$/.exec(n))) reg.advancement.add(`${m[1]}:${m[2]}`)
    else if ((m = /^data\/([^/]+)\/worldgen\/biome\/(.+)\.json$/.exec(n))) reg.biome.add(`${m[1]}:${m[2]}`)
    else if ((m = /^data\/([^/]+)\/dimension\/(.+)\.json$/.exec(n))) reg.dimension.add(`${m[1]}:${m[2]}`)
    else if (/^assets\/[^/]+\/lang\/en_us\.json$/.test(n)) {
      try { for (const k of Object.keys(JSON.parse(zip.text(n)))) if ((m = /^entity\.([a-z0-9_.-]+)\.([a-z0-9_/]+)$/.exec(k))) reg.entity.add(`${m[1]}:${m[2]}`) } catch {}
    }
  }
}
// WinterBound items registered by KubeJS: literal create('winterbound:x') and helper calls part('x', ...).
for (const f of fs.readdirSync(path.join(root, 'kubejs/startup_scripts')).filter(f => f.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(root, 'kubejs/startup_scripts', f), 'utf8')
  for (const m of src.matchAll(/create\(\s*['"`](winterbound:[a-z0-9_/]+)['"`]/g)) reg.item.add(m[1])
  for (const m of src.matchAll(/\b(?:part|toy|item|block|keepsake|food|make)\(\s*['"]([a-z0-9_]+)['"]/g)) reg.item.add('winterbound:' + m[1])
}
for (const f of fs.readdirSync(path.join(root, 'kubejs/assets/winterbound/textures/item')).filter(f => f.endsWith('.png'))) reg.item.add('winterbound:' + f.slice(0, -4))
reg.item.add('itemfilters:tag'); reg.item.add('itemfilters:or')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify({ schemaVersion: 1, source: 'static JAR scan (weaker than a client dump)', jars: jars.length, registries: Object.fromEntries(Object.entries(reg).map(([k, v]) => [k, [...v].sort()])) }) + '\n')
console.log(`Scanned ${jars.length} JARs:`, Object.fromEntries(Object.entries(reg).map(([k, v]) => [k, v.size])))
