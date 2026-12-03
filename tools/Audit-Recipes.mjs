// WinterBound recipe-prerequisite audit (original). Node 22+, no packages. Read-only.
//
// Builds a crafting graph from the vanilla client jar, every mod jar and the pack's own KubeJS recipes, then works out the
// cheapest "progression tier" at which each item can be made: 0 start, 1 iron, 2 diamond, 3 nether, 4 end. Quest item
// tasks are checked against the tier their chapter is meant to teach, so an Act I quest that secretly needs Nether brick
// (the Cold Sweat hearth) is reported with the ingredient chain that causes it.
//
// Usage: node tools/Audit-Recipes.mjs [--mods <dir>] [--vanilla <client.jar>] [--json out.json] [--md out.md]
//   --mods     folder of mod jars (default: <instance>/mods)
//   --vanilla  Minecraft 1.20.1 client jar (default: %CURSEFORGE%/minecraft/Install/versions/1.20.1/1.20.1.jar)
// Without jars the tool cannot run; jar contents are never copied into the repository.
//
// Limits (stated in the report too): KubeJS script edits are modelled from a short list below, not by running KubeJS;
// loot, trades and world generation count as tier 0 unless listed in RAW_TIERS; machine recipes take the tier of their
// machine where RECIPE_TYPE_TIERS knows it. The result is a static guide for human review, not runtime proof.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const modsDir = arg('--mods') || path.join(root, 'mods');
const vanillaJar = arg('--vanilla') || path.join(os.homedir(), 'curseforge/minecraft/Install/versions/1.20.1/1.20.1.jar');
const forgeJar = arg('--forge') || path.join(os.homedir(), 'curseforge/minecraft/Install/libraries/net/minecraftforge/forge/1.20.1-47.4.6/forge-1.20.1-47.4.6-universal.jar');

export const TIER_NAMES = ['start', 'iron', 'diamond', 'nether', 'end'];

// Items obtained without a recipe that are not start-of-game materials. Everything else without a recipe is tier 0.
const RAW_TIERS = {
  0: ['minecraft:honeycomb', 'minecraft:honey_bottle', 'minecraft:milk_bucket', 'minecraft:water_bucket', 'minecraft:ink_sac',
    'minecraft:snowball', 'minecraft:clay_ball', 'minecraft:egg', 'minecraft:sweet_berries', 'minecraft:feather',
    // common world blocks that also happen to have a recipe
    'minecraft:cobblestone', 'minecraft:stone', 'minecraft:dirt', 'minecraft:sand', 'minecraft:red_sand', 'minecraft:gravel',
    'minecraft:snow_block', 'minecraft:ice', 'minecraft:packed_ice', 'minecraft:cobbled_deepslate', 'minecraft:andesite',
    'minecraft:diorite', 'minecraft:granite', 'minecraft:clay', 'minecraft:moss_block', 'minecraft:calcite', 'minecraft:tuff',
    'minecraft:white_wool', 'minecraft:string', 'minecraft:leather', 'minecraft:wheat', 'minecraft:mud',
    // filled by using a container or shears on the world or an animal, not crafted
    'cold_sweat:filled_waterskin', 'snuffles:snuffle_fluff', 'crittersandcompanions:koi_fish_bucket', 'minecraft:cod_bucket'],
  1: ['minecraft:raw_iron', 'minecraft:iron_ore', 'minecraft:deepslate_iron_ore', 'minecraft:raw_gold', 'minecraft:raw_copper',
    'minecraft:redstone', 'minecraft:lapis_lazuli', 'minecraft:glowstone_dust', 'minecraft:amethyst_shard', 'create:raw_zinc', 'create:zinc_ore',
    'minecraft:emerald', 'minecraft:slime_ball', 'minecraft:gunpowder', 'minecraft:ender_pearl', 'minecraft:glow_ink_sac'],
  2: ['minecraft:diamond', 'minecraft:obsidian', 'minecraft:crying_obsidian', 'minecraft:echo_shard', 'minecraft:heart_of_the_sea'],
  3: ['minecraft:netherrack', 'minecraft:nether_brick', 'minecraft:soul_sand', 'minecraft:soul_soil', 'minecraft:quartz',
    'minecraft:nether_quartz_ore', 'minecraft:blaze_rod', 'minecraft:magma_cream',
    'minecraft:ghast_tear', 'minecraft:nether_wart', 'minecraft:ancient_debris', 'minecraft:basalt', 'minecraft:blackstone',
    'minecraft:crimson_stem', 'minecraft:warped_stem', 'minecraft:shroomlight', 'minecraft:wither_skeleton_skull',
    'minecraft:nether_star', 'minecraft:crimson_fungus', 'minecraft:warped_fungus', 'minecraft:magma_block', 'minecraft:gilded_blackstone',
    'minecraft:netherite_upgrade_smithing_template', 'minecraft:piglin_head', 'minecraft:soul_lantern'],
  4: ['minecraft:end_stone', 'minecraft:chorus_fruit', 'minecraft:shulker_shell', 'minecraft:elytra', 'minecraft:dragon_breath',
    'minecraft:dragon_egg', 'minecraft:dragon_head', 'minecraft:purpur_block']
};
// Recipe types that need a station whose own tier is higher than its ingredients.
const RECIPE_TYPE_TIERS = {
  // Deployers need a brass hand and mechanical crafters an electron tube (brass and rose quartz), so both sit behind
  // the blaze burner and the Nether.
  'minecraft:smithing_transform': 1, 'create:sequenced_assembly': 3, 'create:mechanical_crafting': 3,
  'create:compacting': 1, 'create:pressing': 1, 'create:milling': 1, 'create:crushing': 1, 'create:cutting': 1,
  'create:filling': 1, 'create:emptying': 1, 'create:deploying': 3, 'create:item_application': 0, 'create:splashing': 1,
  'create:haunting': 3, 'ars_nouveau:enchanting_apparatus': 2, 'ars_nouveau:imbuement': 1, 'ars_nouveau:glyph': 2
};
const HEAT_TIER = { heated: 3, superheated: 3 };
// Recipes the pack's KubeJS scripts remove or add (kept by hand; checked against kubejs/server_scripts by a grep in the report).
const KUBEJS_REMOVED_OUTPUT = [/^magistuarmory:(tin|bronze|silver)_.+/];
const KUBEJS_REMOVED_ID = ['tacz:gun_smith_table'];
const KUBEJS_ADDED = [
  { id: 'winterbound:starter_boiler', out: 'cold_sweat:boiler', in: [['#forge:cobblestone'], ['minecraft:furnace']] },
  { id: 'winterbound:wool_boots', out: 'minecraft:leather_boots', in: [['#minecraft:wool'], ['minecraft:string']] },
  { id: 'winterbound:wool_hood', out: 'minecraft:leather_helmet', in: [['#minecraft:wool'], ['minecraft:string']] },
  { id: 'winterbound:wool_coat', out: 'minecraft:leather_chestplate', in: [['#minecraft:wool'], ['minecraft:string']] },
  { id: 'winterbound:wool_trousers', out: 'minecraft:leather_leggings', in: [['#minecraft:wool'], ['minecraft:string']] },
  { id: 'winterbound:hearth_offering', out: 'winterbound:hearth_offering', in: [['#minecraft:planks'], ['minecraft:chest'], ['minecraft:campfire']] },
  { id: 'winterbound:alpha5/gun_smith_table', out: 'tacz:gun_smith_table', in: [['#minecraft:logs'], ['create:iron_sheet'], ['create:andesite_casing'], ['#forge:ingots/iron']] },
  { id: 'winterbound:toys/toy_soldier', out: 'winterbound:toy_soldier', in: [['minecraft:black_dye'], ['minecraft:red_dye'], ['winterbound:toy_parts']] },
  { id: 'winterbound:toys/plush_bear', out: 'winterbound:plush_bear', in: [['minecraft:brown_wool'], ['minecraft:string']] },
  { id: 'winterbound:toys/toy_parts', out: 'winterbound:toy_parts', in: [['#minecraft:planks'], ['minecraft:stick']] },
  { id: 'winterbound:toys/clockwork_spring', out: 'winterbound:clockwork_spring', in: [['minecraft:iron_nugget']] },
  { id: 'winterbound:toys/wrapping_paper', out: 'winterbound:wrapping_paper', in: [['minecraft:paper'], ['minecraft:red_dye'], ['minecraft:green_dye']] },
  { id: 'winterbound:toys/ribbon', out: 'winterbound:ribbon', in: [['minecraft:string'], ['minecraft:red_dye']] },
  { id: 'winterbound:toys/wrap', out: 'winterbound:wrapped_gift', in: [['#winterbound:toys'], ['winterbound:wrapping_paper'], ['winterbound:ribbon']] },
  { id: 'winterbound:echoes/star_lens', out: 'winterbound:star_lens', in: [['minecraft:glass'], ['minecraft:amethyst_shard']] },
  { id: 'winterbound:night/star_ward', out: 'winterbound:star_ward', in: [['minecraft:amethyst_block'], ['winterbound:star_lens'], ['minecraft:gold_ingot'], ['winterbound:star_shard']] }
];

function openZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw Error('Not a zip');
  const count = buf.readUInt16LE(eocd + 10), offset = buf.readUInt32LE(eocd + 16);
  const entries = new Map();
  for (let i = 0, p = offset; i < count; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    entries.set(buf.toString('utf8', p + 46, p + 46 + nlen), { method, csize, local: buf.readUInt32LE(p + 42) });
    p += 46 + nlen + xlen + clen;
  }
  return {
    names: () => [...entries.keys()],
    text(name) {
      const e = entries.get(name);
      const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
      const raw = buf.subarray(start, start + e.csize);
      return (e.method === 0 ? raw : zlib.inflateRawSync(raw)).toString('utf8').replace(/^﻿/, '');
    }
  };
}

const parse = t => { try { return JSON.parse(t); } catch { return null; } };
const recipes = [];          // { id, type, out: [item], in: [[alt...]], station }
const tags = new Map();      // tag -> Set(entries)
const loadedMods = new Set(['minecraft', 'forge']);
const blockLoot = new Map();  // block id -> Set(item)
const entityLoot = new Map(); // entity id -> Set(item)
const chestLoot = new Map();  // chest/archaeology/gameplay loot table -> Set(item); exploration, so at least iron tier
const lootItems = node => {
  const out = new Set();
  const walk = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(walk);
    if ((n.type === 'minecraft:item' || n.type === 'item') && typeof n.name === 'string') out.add(n.name);
    Object.values(n).forEach(walk); };
  walk(node); return out;
};
// Entities whose drops belong to a later tier than tier 0.
const ENTITY_TIERS = { 3: /^minecraft:(blaze|ghast|wither_skeleton|magma_cube|piglin|piglin_brute|hoglin|zoglin|strider|zombified_piglin|wither)$/,
  4: /^minecraft:(shulker|ender_dragon|endermite)$/ };
// Dimension or boss mods whose raw materials need a portal or a fight: tier of the earliest access.
const NAMESPACE_RAW_TIERS = { ae2: 2, twilightforest: 2, blue_skies: 2, cataclysm: 4, alexscaves: 1, mowziesmobs: 1 };

function addTag(tag, values, replace) {
  if (!tags.has(tag) || replace) tags.set(tag, new Set());
  for (const v of values || []) tags.get(tag).add(typeof v === 'string' ? v : v.id);
}
function ingredientAlts(node) {
  if (node == null) return [];
  if (Array.isArray(node)) return node.flatMap(ingredientAlts);
  if (typeof node === 'string') return [node.startsWith('#') ? node : node];
  if (typeof node.item === 'string') return [node.item];
  if (typeof node.tag === 'string') return ['#' + node.tag];
  if (node.item && typeof node.item === 'object') return ingredientAlts(node.item);
  if (node.ingredient) return ingredientAlts(node.ingredient);
  if (node.value) return ingredientAlts(node.value);
  if (node.type === 'forge:nbt' && node.item) return [node.item];
  return [];
}
const OUTPUT_KEYS = new Set(['result', 'results', 'output', 'outputs', 'conditions', 'transitionalItem', 'result_item']);
function collectInputs(obj, out, key) {
  if (obj == null || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    if (key === 'ingredients' || key === 'ingredient' || key === 'pedestalItems' || key === 'materials') {
      for (const x of obj) { const alts = ingredientAlts(x.item && typeof x.item === 'object' ? x.item : x); if (alts.length) out.push(alts); else collectInputs(x, out); }
      return;
    }
    obj.forEach(x => collectInputs(x, out, key)); return;
  }
  const alts = (obj.item || obj.tag) && Object.keys(obj).every(k => ['item', 'tag', 'count', 'amount', 'nbt', 'type', 'chance'].includes(k)) ? ingredientAlts(obj) : [];
  if (alts.length) { out.push(alts); return; }
  for (const [k, v] of Object.entries(obj)) if (!OUTPUT_KEYS.has(k) && k !== 'key' && k !== 'pattern') collectInputs(v, out, k);
  if (obj.key && typeof obj.key === 'object') for (const v of Object.values(obj.key)) { const a = ingredientAlts(v); if (a.length) out.push(a); }
}
function collectOutputs(json) {
  const outs = [];
  for (const k of ['result', 'results', 'output', 'outputs']) {
    const v = json[k];
    if (!v) continue;
    for (const x of Array.isArray(v) ? v : [v]) {
      if (typeof x === 'string') outs.push(x);
      else if (typeof x.item === 'string') outs.push(x.item);
      else if (x.id && typeof x.id === 'string' && x.id.includes(':')) outs.push(x.id);
    }
  }
  return outs;
}
function conditionsOk(json) {
  const conds = json.conditions || json['forge:conditions'] || [];
  const check = c => {
    if (!c || !c.type) return true;
    if (c.type === 'forge:mod_loaded') return loadedMods.has(c.modid);
    if (c.type === 'forge:not') return !check(c.value);
    if (c.type === 'forge:and') return (c.values || []).every(check);
    if (c.type === 'forge:or') return (c.values || []).some(check);
    return true;
  };
  return conds.every(check);
}
function addRecipe(id, json, source) {
  if (!json || typeof json !== 'object' || !json.type) return;
  if (json.type === 'forge:conditional') { (json.recipes || []).forEach((r, i) => { if (conditionsOk(r)) addRecipe(i ? `${id}#${i}` : id, r.recipe, source); }); return; }
  if (!conditionsOk(json)) return;
  const outs = collectOutputs(json);
  if (!outs.length) return;
  const ins = [];
  collectInputs(json, ins);
  let station = RECIPE_TYPE_TIERS[json.type] ?? 0;
  if (json.heatRequirement && HEAT_TIER[json.heatRequirement]) station = Math.max(station, HEAT_TIER[json.heatRequirement]);
  recipes.push({ id, type: json.type, out: outs, in: ins, station, source });
}
function loadJar(file, label) {
  const z = openZip(fs.readFileSync(file));
  const names = z.names();
  const toml = names.includes('META-INF/mods.toml') ? z.text('META-INF/mods.toml') : '';
  for (const m of toml.matchAll(/modId\s*=\s*"([^"]+)"/g)) loadedMods.add(m[1]);
  return { z, names, label };
}
function ingest({ z, names, label }) {
  for (const n of names) {
    let m = /^data\/([^/]+)\/recipes\/(.+)\.json$/.exec(n);
    if (m) { addRecipe(`${m[1]}:${m[2]}`, parse(z.text(n)), label); continue; }
    m = /^data\/([^/]+)\/loot_tables\/(blocks|entities)\/(.+)\.json$/.exec(n);
    if (m) {
      const t = z.text(n), j = parse(t);
      if (!j) continue;
      const items = lootItems(j);
      if (m[2] === 'blocks') { items.crop = t.includes('block_state_property'); blockLoot.set(`${m[1]}:${m[3]}`, items); } else entityLoot.set(`${m[1]}:${m[3]}`, items);
      continue;
    }
    m = /^data\/([^/]+)\/loot_tables\/((?:chests|archaeology|gameplay)\/.+|.*chest.*)\.json$/.exec(n);
    if (m) { const j = parse(z.text(n)); if (j) chestLoot.set(`${m[1]}:${m[2]}`, lootItems(j)); continue; }
    m = /^data\/([^/]+)\/tags\/items\/(.+)\.json$/.exec(n);
    if (m) { const j = parse(z.text(n)); if (j) addTag(`${m[1]}:${m[2]}`, j.values, j.replace); }
  }
}

function main() {
  if (!fs.existsSync(modsDir) || !fs.existsSync(vanillaJar)) {
    console.error(`Need jars: --mods ${modsDir} and --vanilla ${vanillaJar}`); process.exit(2);
  }
  const jars = [loadJar(vanillaJar, 'minecraft')];
  if (fs.existsSync(forgeJar)) jars.push(loadJar(forgeJar, 'forge')); else console.warn('Forge jar not found: forge:* tags will be empty');
  for (const f of fs.readdirSync(modsDir).filter(f => f.endsWith('.jar')).sort()) {
    try { jars.push(loadJar(path.join(modsDir, f), f)); } catch (e) { console.warn('skip', f, e.message); }
  }
  jars.forEach(ingest);
  // Pack data recipes and KubeJS tags/recipes.
  const kjData = path.join(root, 'kubejs/data');
  const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
  for (const f of walk(kjData)) {
    const rel = path.relative(kjData, f).split(path.sep);
    if (rel[1] === 'recipes') addRecipe(`${rel[0]}:${rel.slice(2).join('/').replace(/\.json$/, '')}`, parse(fs.readFileSync(f, 'utf8')), 'kubejs/data');
  }
  // Literal event.shaped / event.shapeless calls in the pack's server scripts.
  for (const f of walk(path.join(root, 'kubejs/server_scripts')).filter(f => f.endsWith('.js'))) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/event\.shaped\('(?:\d+x )?([a-z0-9_]+:[a-z0-9_/]+)',\s*\[[^\]]*\],\s*\{([^}]*)\}\)(?:\.id\('([^']+)'\))?/g)) {
      const ins = [...m[2].matchAll(/:\s*'([#a-z0-9_:/.]+)'/g)].map(x => [x[1]]);
      recipes.push({ id: m[3] || 'kubejs:' + m[1], type: 'kubejs', out: [m[1]], in: ins, station: 0, source: path.basename(f) });
    }
    for (const m of src.matchAll(/event\.shapeless\('(?:\d+x )?([a-z0-9_]+:[a-z0-9_/]+)',\s*\[([^\]]*)\]\)(?:\.id\('([^']+)'\))?/g)) {
      const ins = [...m[2].matchAll(/'(?:\d+x )?([#a-z0-9_:/.]+)'/g)].map(x => [x[1]]);
      recipes.push({ id: m[3] || 'kubejs:' + m[1], type: 'kubejs', out: [m[1]], in: ins, station: 0, source: path.basename(f) });
    }
  }
  for (const r of KUBEJS_ADDED) recipes.push({ id: r.id, type: 'kubejs', out: [r.out], in: r.in, station: 0, source: 'kubejs' });
  for (const f of walk(path.join(root, 'kubejs/server_scripts')).filter(f => f.endsWith('.js'))) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/event\.add\('([a-z0-9_:/.]+)',\s*\[([^\]]*)\]/g)) {
      const items = [...m[2].matchAll(/'([#a-z0-9_:/.]+)'/g)].map(x => x[1]);
      addTag(m[1], items);
    }
  }
  // Tags built by helper functions in 10_winter_world.js (any single piece of an armour tier).
  const pieces = (ns, mat, slots) => (slots || ['helmet', 'chestplate', 'leggings', 'boots']).map(x => `${ns}:${mat}_${x}`);
  for (const [t, v] of Object.entries({ leather: pieces('minecraft', 'leather'), iron: pieces('minecraft', 'iron'), diamond: pieces('minecraft', 'diamond'),
    netherite: pieces('minecraft', 'netherite'), naga: pieces('twilightforest', 'naga', ['chestplate', 'leggings']),
    knightmetal: pieces('twilightforest', 'knightmetal'), arctic: pieces('twilightforest', 'arctic'), fur: pieces('cold_sweat', 'goat_fur'), gold: pieces('minecraft', 'golden') })) addTag('winterbound:armor/' + t, v);
  addTag('winterbound:toys', ['winterbound:toy_soldier', 'winterbound:plush_bear', 'winterbound:toy_train', 'winterbound:wooden_rocking_horse']); // startup .tag()
  // Regex tags in 10_winter_world.js: event.add(tag, /^namespace:/).
  { const known = new Set(recipes.flatMap(r => r.out)); for (const f of walk(path.join(root, 'kubejs/server_scripts')).filter(f => f.endsWith('.js'))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/event\.add\('([a-z0-9_:/.]+)',\s*\/\^([a-z0-9_]+):\//g)) addTag(m[1], [...known].filter(i => i.startsWith(m[2] + ':'))); }
  const active = recipes.filter(r => !KUBEJS_REMOVED_ID.includes(r.id) && !r.out.some(o => KUBEJS_REMOVED_OUTPUT.some(rx => rx.test(o))));

  const rawTier = new Map();
  for (const [t, items] of Object.entries(RAW_TIERS)) for (const i of items) rawTier.set(i, Number(t));
  const byOut = new Map(), byOutAll = new Map();
  for (const r of recipes) for (const o of r.out) { if (!byOutAll.has(o)) byOutAll.set(o, []); byOutAll.get(o).push(r); }
  for (const r of active) for (const o of r.out) { if (!byOut.has(o)) byOut.set(o, []); byOut.get(o).push(r); }

  const tagMembers = (t, seen = new Set()) => {
    if (seen.has(t)) return []; seen.add(t);
    return [...(tags.get(t) || [])].flatMap(v => v.startsWith('#') ? tagMembers(v.slice(1), seen) : [v.replace(/\?$/, '')]);
  };
  const tier = new Map(), via = new Map();
  const tierOf = id => id.startsWith('#') ? Math.min(99, ...tagMembers(id.slice(1)).map(x => tier.get(x) ?? 99)) : (tier.get(id) ?? 99);
  // Raw items: anything never produced by a recipe.
  const produced = new Set(byOut.keys());
  const allItems = new Set([...produced]);
  const namedInput = new Set();
  for (const r of active) for (const slot of r.in) for (const a of slot) if (!a.startsWith('#')) { allItems.add(a); namedInput.add(a); }
  for (const t of tags.keys()) for (const m of tagMembers(t)) allItems.add(m);
  // Natural items: drops of blocks that cannot be crafted (crops, plants, ores, leaves) and mob drops.
  const natural = new Map();
  const note = (i, t) => { if (!natural.has(i) || t < natural.get(i)) natural.set(i, t); };
  const nsTier = id => NAMESPACE_RAW_TIERS[id.split(':')[0]] ?? 0;
  const plantLike = /(_ore|crop|crops|leaves|wheat|carrots|potatoes|beetroots|berr|bush|grass|fern|vine|plant|sapling|_stage|wild_|mushroom|flower|cluster)$|^[^:]+:(wild_|.*_crop)/;
  for (const [b, items] of blockLoot) {
    const grows = plantLike.test(b) || items.crop;
    if (produced.has(b) && !grows) continue;
    const bt = /_ore$|ancient_debris/.test(b) && !/coal_ore$/.test(b) ? 1 : nsTier(b);
    for (const i of items) if (!produced.has(i) || grows) note(i, Math.max(bt, rawTier.get(i) ?? 0));
  }
  for (const [e, items] of entityLoot) {
    let et = nsTier(e);
    for (const [t, rx] of Object.entries(ENTITY_TIERS)) if (rx.test(e)) et = Math.max(et, Number(t));
    for (const i of items) note(i, Math.max(et, produced.has(i) ? 1 : 0, rawTier.get(i) ?? 0));
  }
  for (const [c, items] of chestLoot) { const ct = Math.max(1, nsTier(c), /nether|bastion|fortress|ruined_portal/.test(c) ? 3 : 0, /end_city|end\//.test(c) ? 4 : 0); for (const i of items) if (!produced.has(i)) note(i, Math.max(ct, rawTier.get(i) ?? 0)); }
  for (const [i, t] of natural) allItems.add(i);
  for (const i of rawTier.keys()) allItems.add(i);
  for (const i of allItems) if (natural.has(i) && !rawTier.has(i)) { tier.set(i, natural.get(i)); via.set(i, 'natural (block or mob drop)'); }
  for (const i of allItems) if (tier.has(i)) continue; else if (rawTier.has(i)) { tier.set(i, rawTier.get(i)); via.set(i, 'raw'); } else if (!produced.has(i) && namedInput.has(i)) { tier.set(i, /_ore$/.test(i) && !/coal_ore$/.test(i) ? 1 : nsTier(i)); via.set(i, 'raw (no recipe)'); }
  // Items known only as tag members, with no recipe, loot or raw entry (compat items for absent mods), stay unreachable.
  // Iron, gold and copper ingots: smelting already covers them; raw ore drops are tier 1 via RAW_TIERS.
  let changed = true, rounds = 0;
  while (changed && rounds++ < 60) {
    changed = false;
    for (const r of active) {
      let t = r.station;
      for (const slot of r.in) t = Math.max(t, Math.min(99, ...slot.map(tierOf)));
      if (t >= 99) continue;
      for (const o of r.out) {
        if (rawTier.has(o)) continue;
        if (t < (tier.get(o) ?? 99) || (via.get(o) === 'raw (no recipe)' && t < 99 && false)) { tier.set(o, t); via.set(o, r.id); changed = true; }
      }
    }
  }
  // Explain an item's tier: the recipe used and the ingredient that sets the tier, recursively.
  const explain = (id, depth = 0, seen = new Set()) => {
    const t = tierOf(id);
    if (depth > 6 || seen.has(id)) return [];
    seen.add(id);
    if (id.startsWith('#')) {
      const best = tagMembers(id.slice(1)).sort((a, b) => (tier.get(a) ?? 99) - (tier.get(b) ?? 99))[0];
      return best ? [`${'  '.repeat(depth)}${id} -> cheapest member ${best}`, ...explain(best, depth + 1, seen)] : [`${'  '.repeat(depth)}${id} (empty tag)`];
    }
    const v = via.get(id);
    if (t >= 99) {
      const rs = (byOutAll.get(id) || []).slice(0, 3);
      if (!rs.length) return [`${'  '.repeat(depth)}${id} [unreachable] no recipe or source known`];
      const lines = [`${'  '.repeat(depth)}${id} [unreachable]`];
      for (const r of rs) {
        const bad = r.in.filter(slot => Math.min(99, ...slot.map(tierOf)) >= 99).map(slot => slot.join('|'));
        lines.push(`${'  '.repeat(depth + 1)}${r.id} (${r.type}) blocked by: ${bad.join(', ') || 'nothing?'}`);
      }
      return lines;
    }
    const line = `${'  '.repeat(depth)}${id} [${TIER_NAMES[t] ?? 'unreachable'}] via ${v ?? 'nothing'}`;
    const r = active.find(x => x.id === v);
    if (!r || t === 0) return [line];
    const lines = [line];
    if (r.station === t && r.station > 0) lines.push(`${'  '.repeat(depth + 1)}(station or heat requirement of ${r.type})`);
    for (const slot of r.in) {
      const st = Math.min(99, ...slot.map(tierOf));
      if (st === t) { const best = slot.sort((a, b) => tierOf(a) - tierOf(b))[0]; lines.push(...explain(best, depth + 1, seen)); break; }
    }
    return lines;
  };
  return { tier, tierOf, explain, tags, tagMembers, active, byOut };
}

// Quest task inputs: a plain item id, an Item Filters tag, or an item with NBT (counted as its base item).
function questItemInputs(task) {
  const it = task.item;
  if (typeof it === 'string') return [{ id: it }];
  if (it && it.id === 'itemfilters:tag') return [{ id: '#' + it.tag.value, any: true }];
  if (it && it.id === 'itemfilters:or') return (it.tag.items || []).map(x => ({ id: typeof x === 'string' ? x : x.id, any: true }));
  return it && it.id ? [{ id: it.id }] : [];
}

// Advancement tasks that can only be earned by making or using a particular item.
const ADVANCEMENT_ITEMS = {
  'cold_sweat:use_hearth': 'cold_sweat:hearth', 'cold_sweat:use_smokestack': 'cold_sweat:smokestack', 'cold_sweat:use_boiler': 'cold_sweat:boiler',
  'cold_sweat:use_icebox': 'cold_sweat:icebox', 'minecraft:story/enter_the_nether': 'minecraft:obsidian',
  'minecraft:nether/obtain_blaze_rod': 'minecraft:blaze_rod', 'minecraft:story/mine_diamond': 'minecraft:diamond',
  'minecraft:adventure/walk_on_powder_snow_with_leather_boots': 'minecraft:leather_boots'
};
export const CHAPTER_TIER = {
  a_welcome: 0, a_home: 1, a_land: 1, b_survival: 1, c_settlement: 1, c_hearth: 1, c_neighbours: 1, c_town: 1,
  d_christmas_spirit: 1, k_field_guide: 1, f_craft_architecture: 1, e_craft_hearth: 1, q_wildlife: 1, o_craft_market: 1,
  // Act III opens before the Nether expedition: the market and bakery must not need it unless a quest says so.
  c_our_winter: 1, c_bakery: 1
};
// Accepted exceptions, each documented in the quest text.
export const ACCEPTED = {
  '5A27C4B200030004': 'Trade profession: the quest says quartz comes from the Nether expedition, a master mason or a friend.'
};
// A quest may legitimately need a higher tier when one of its prerequisites (same chapter or not) already asks
// for an item of that tier: the market stall after the quartz comparator, for example.

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const g = main();
  const chaptersDir = path.join(root, 'questbook/chapters');
  const rows = [];
  for (const f of fs.readdirSync(chaptersDir).filter(f => f.endsWith('.json')).sort()) {
    const ch = JSON.parse(fs.readFileSync(path.join(chaptersDir, f), 'utf8'));
    const key = f.replace(/\.json$/, '');
    for (const q of ch.quests || []) for (const t of q.tasks || []) {
      if (t.type === 'advancement' && ADVANCEMENT_ITEMS[t.advancement]) {
        const id = ADVANCEMENT_ITEMS[t.advancement];
        rows.push({ chapter: key, quest: q.id, title: (q.title || '').replace(/&./g, ''), item: id, tier: g.tierOf(id), how: 'advancement ' + t.advancement });
        continue;
      }
      if (t.type !== 'item') continue;
      for (const input of questItemInputs(t)) {
        const tt = g.tierOf(input.id);
        rows.push({ chapter: key, quest: q.id, title: (q.title || '').replace(/&./g, ''), item: input.id, any: input.any, tier: tt });
      }
    }
  }
  // A task with several accepted items is satisfiable at the cheapest one.
  const byTask = new Map();
  for (const r of rows) { const k = r.quest + '|' + r.title; const cur = byTask.get(k); if (!cur || r.tier < cur.tier) byTask.set(k, r); }
  const deps = new Map(), own = new Map();
  for (const f of fs.readdirSync(chaptersDir).filter(f => f.endsWith('.json'))) for (const q of JSON.parse(fs.readFileSync(path.join(chaptersDir, f), 'utf8')).quests || []) deps.set(q.id, q.deps || []);
  for (const r of byTask.values()) own.set(r.quest, Math.max(own.get(r.quest) ?? 0, r.tier ?? 0));
  const memo = new Map();
  const inherited = id => { if (memo.has(id)) return memo.get(id); memo.set(id, 0); let t = 0; for (const d of deps.get(id) || []) t = Math.max(t, own.get(d) ?? 0, inherited(d)); memo.set(id, t); return t; };
  const flags = [...byTask.values()].filter(r => CHAPTER_TIER[r.chapter] != null && r.tier > Math.max(CHAPTER_TIER[r.chapter], inherited(r.quest)) && !ACCEPTED[r.quest]);
  const md = ['# Recipe prerequisite audit', '', `Generated by \`node tools/Audit-Recipes.mjs\` from ${g.active.length} recipes (vanilla 1.20.1, installed mod jars, pack KubeJS).`,
    'Tiers: start, iron, diamond, nether, end. Loot, trades and world generation count as start unless listed as raw materials in the tool.', '',
    '## Early-chapter tasks above their chapter tier', ''];
  if (!flags.length) md.push('None.');
  for (const r of flags) md.push(`- **${r.chapter}** ${r.title} (\`${r.quest}\`): \`${r.item}\`${r.how ? ' (' + r.how + ')' : ''} needs **${TIER_NAMES[r.tier] ?? 'unreachable'}**`, '', '```', ...g.explain(r.item), '```', '');
  md.push('', '## Accepted exceptions', '', ...Object.entries(ACCEPTED).map(([q, why]) => `- \`${q}\`: ${why}`));
  md.push('', '## Every quest item task', '', '| Chapter | Quest | Item | Tier |', '|---|---|---|---|');
  for (const r of [...byTask.values()].sort((a, b) => a.chapter.localeCompare(b.chapter) || a.title.localeCompare(b.title)))
    md.push(`| ${r.chapter} | ${r.title} | \`${r.item}\` | ${TIER_NAMES[r.tier] ?? 'unreachable'} |`);
  const extra = (arg('--explain') || '').split(',').filter(Boolean);
  for (const id of extra) console.log(g.explain(id).join('\n'));
  if (arg('--md')) fs.writeFileSync(arg('--md'), md.join('\n') + '\n');
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(Object.fromEntries([...g.tier].sort()), null, 0));
  console.log(`recipes ${g.active.length}; quest item tasks ${byTask.size}; early tasks above tier: ${flags.length}`);
  for (const r of flags) console.log(`  ${r.chapter}  ${r.title}  ${r.item}  ${TIER_NAMES[r.tier] ?? 'unreachable'}`);
}
export { main as buildGraph };
