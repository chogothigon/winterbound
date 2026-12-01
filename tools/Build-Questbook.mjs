// WinterBound questbook builder (original). Source of truth: questbook/*.json (groups, ID ranges, chapters).
// Writes deterministic FTB Quests SNBT for the chapters it owns and validates the whole source.
// Usage: node tools/Build-Questbook.mjs            validate and write config/ftbquests/quests/{chapter_groups,chapters/*}.snbt
//        node tools/Build-Questbook.mjs --check    validate only (exit 1 on errors); used by tools/validate.mjs
// IDs are never generated: every chapter, quest, task and reward ID is written by hand in the source and must
// sit inside the chapter's allocated range in questbook/ids.json. Layouts (x, y) are authored, never recomputed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'questbook');
const out = path.join(root, 'config/ftbquests/quests');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const ids = read(path.join(src, 'ids.json'));
const groups = read(path.join(src, 'groups.json'));
const chapterFiles = fs.readdirSync(path.join(src, 'chapters')).filter(f => f.endsWith('.json')).sort();
const chapters = chapterFiles.map(f => ({ file: f, ...read(path.join(src, 'chapters', f)) }));
const registryFile = path.join(root, 'local/winterbound/registry-items.json');
const registry = fs.existsSync(registryFile) ? new Set(read(registryFile).items) : null;

const errors = [];
const warnings = [];
const err = m => errors.push(m);
const HEX = /^[0-9A-F]{16}$/;
const SHAPES = { personal: 'rsquare', optional: 'circle', community: 'diamond', mastery: 'hexagon' };
const TASK_TYPES = new Set(['item', 'checkmark', 'custom', 'advancement', 'kill', 'dimension', 'biome', 'stat', 'location', 'observation', 'xp']);

// ---- Validation --------------------------------------------------------------------------------------------
const seen = new Map();
const claim = (id, where) => {
  if (!HEX.test(id)) err(`${where}: ID ${id} is not 16 upper-case hex digits`);
  if (seen.has(id)) err(`${where}: duplicate ID ${id} (also ${seen.get(id)})`);
  seen.set(id, where);
};
const inRange = (id, range, where) => {
  if (!range) return err(`${where}: chapter has no ID range in questbook/ids.json`);
  if (!id.startsWith(ids.prefix) || id.slice(ids.prefix.length, ids.prefix.length + range.length) !== range) err(`${where}: ID ${id} outside allocated range ${ids.prefix}${range}xxx`);
};
const checkItem = (item, where) => {
  if (typeof item !== 'string' || !/^[a-z0-9_.-]+:[a-z0-9_/.-]+$/.test(item)) return err(`${where}: invalid item id ${item}`);
  if (registry && !registry.has(item)) err(`${where}: item ${item} is not in the dumped registry`);
};
for (const g of groups.groups) claim(g.id, `group ${g.key}`);
const groupKeys = new Set(groups.groups.map(g => g.key));
const allQuests = new Map();
for (const ch of chapters) {
  const where = `chapter ${ch.file}`;
  const range = ids.ranges[ch.range];
  if (!groupKeys.has(ch.group)) err(`${where}: unknown group ${ch.group}`);
  claim(ch.id, where); inRange(ch.id, range, where);
  if (ch.icon) checkItem(ch.icon, `${where} icon`);
  for (const q of ch.quests) {
    const qw = `${ch.file} quest ${q.id} "${q.title}"`;
    claim(q.id, qw); inRange(q.id, range, qw);
    allQuests.set(q.id, { ...q, chapter: ch.file });
    if (!SHAPES[q.scope]) err(`${qw}: scope must be personal, optional, community or mastery`);
    if (q.shape && q.shape !== SHAPES[q.scope]) err(`${qw}: shape ${q.shape} contradicts scope ${q.scope}`);
    if (q.scope === 'community' && !q.tasks.some(t => t.type === 'custom')) err(`${qw}: community quests must mirror the ledger with a custom task`);
    // FTB Quests stops task progress until dependencies are complete, so a community bar must never wait on a personal quest.
    if (q.scope === 'community') for (const d of q.deps || []) if (chapters.some(c => c.quests.some(x => x.id === d && x.scope !== 'community'))) err(`${qw}: community quests may only depend on other community quests`);
    if (q.scope !== 'community' && q.tasks.some(t => t.type === 'custom' && (t.tags || []).some(x => /^winterbound_(last_hearth|winter_market|great_bakery)$/.test(x)))) err(`${qw}: ledger mirror used outside a community quest`);
    if (!q.description || !q.description.length) err(`${qw}: missing description`);
    if (q.icon) checkItem(q.icon, `${qw} icon`);
    if (!q.tasks || !q.tasks.length) err(`${qw}: no tasks`);
    for (const t of q.tasks || []) {
      claim(t.id, `${qw} task`); inRange(t.id, range, `${qw} task`);
      if (!TASK_TYPES.has(t.type)) err(`${qw}: unsupported task type ${t.type}`);
      if (t.type === 'item') checkItem(t.item, `${qw} task`);
      if (t.type === 'advancement' && !/^[a-z0-9_]+:[a-z0-9_/]+$/.test(t.advancement || '')) err(`${qw}: advancement task needs an advancement id`);
      if (t.type === 'checkmark' && !t.title) err(`${qw}: checkmark tasks must say what the player is confirming`);
      if (t.type === 'kill' && !t.entity) err(`${qw}: kill task needs an entity`);
      if (t.type === 'dimension' && !t.dimension) err(`${qw}: dimension task needs a dimension`);
    }
    for (const r of q.rewards || []) {
      claim(r.id, `${qw} reward`); inRange(r.id, range, `${qw} reward`);
      if (r.type === 'item') checkItem(r.item, `${qw} reward`);
      if (q.scope === 'community') err(`${qw}: community rewards come from ledger entitlements, not quest rewards`);
    }
  }
  // Layout: nodes must not overlap (centre distance below 90% of the mean half-sizes sum).
  const qs = ch.quests;
  for (let i = 0; i < qs.length; i++) for (let j = i + 1; j < qs.length; j++) {
    const a = qs[i], b = qs[j];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    const min = ((a.size || 1) + (b.size || 1)) / 2 * 0.9;
    if (d < min) err(`${ch.file}: quests ${a.id} and ${b.id} overlap (distance ${d.toFixed(2)} < ${min.toFixed(2)})`);
  }
}
for (const [id, q] of allQuests) for (const dep of q.deps || []) if (!allQuests.has(dep)) err(`${q.chapter} quest ${id}: missing dependency ${dep}`);
// Cycle detection
const state = new Map();
const visit = (id, trail) => {
  if (state.get(id) === 2) return;
  if (state.get(id) === 1) return err(`dependency cycle: ${[...trail, id].join(' -> ')}`);
  state.set(id, 1);
  for (const d of allQuests.get(id)?.deps || []) if (allQuests.has(d)) visit(d, [...trail, id]);
  state.set(id, 2);
};
for (const id of allQuests.keys()) visit(id, []);
if (!registry) warnings.push('local/winterbound/registry-items.json missing: item IDs checked for syntax only (run /wbdev dumpitems in a dev world).');

// ---- SNBT writer -------------------------------------------------------------------------------------------
const DOUBLES = new Set(['x', 'y', 'size']);
const q = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
const snbt = (v, indent, key) => {
  const pad = '\t'.repeat(indent);
  if (Array.isArray(v)) {
    if (!v.length) return '[ ]';
    return '[\n' + v.map(x => pad + '\t' + snbt(x, indent + 1)).join('\n') + '\n' + pad + ']';
  }
  if (v && typeof v === 'object') {
    const keys = Object.keys(v).filter(k => v[k] !== undefined).sort();
    return '{\n' + keys.map(k => `${pad}\t${k}: ${snbt(v[k], indent + 1, k)}`).join('\n') + '\n' + pad + '}';
  }
  if (typeof v === 'number') return DOUBLES.has(key) ? `${Number.isInteger(v) ? v.toFixed(1) : v}d` : String(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  return q(v);
};
const toTask = t => {
  const o = { id: t.id, type: t.type };
  for (const [k, v] of Object.entries(t)) if (!['id', 'type'].includes(k)) o[k] = v;
  return o;
};
const toQuest = qq => {
  const o = {
    id: qq.id, title: qq.title, description: qq.description, icon: qq.icon, x: qq.x, y: qq.y,
    shape: SHAPES[qq.scope], subtitle: qq.subtitle, tasks: qq.tasks.map(toTask)
  };
  if (qq.size && qq.size !== 1) o.size = qq.size;
  if (qq.scope === 'optional' || qq.scope === 'mastery' || qq.optional) o.optional = true;
  if (qq.deps && qq.deps.length) o.dependencies = qq.deps;
  if (qq.rewards && qq.rewards.length) o.rewards = qq.rewards.map(r => ({ ...r }));
  if (qq.hideDependencyLines) o.hide_dependency_lines = true;
  return o;
};

if (errors.length) {
  for (const e of errors) console.error('FAIL: ' + e);
  process.exit(1);
}
for (const w of warnings) console.warn('WARN: ' + w);
const total = chapters.reduce((n, c) => n + c.quests.length, 0);
if (process.argv.includes('--check')) {
  console.log(`Questbook source: ${chapters.length} chapters, ${total} quests, ${seen.size} IDs valid.`);
  process.exit(0);
}
fs.writeFileSync(path.join(out, 'chapter_groups.snbt'), snbt({ chapter_groups: groups.groups.map(g => ({ id: g.id, title: g.title })) }, 0) + '\n');
for (const ch of chapters) {
  const file = ch.file.replace(/\.json$/, '');
  const body = {
    default_hide_dependency_lines: false, default_quest_shape: 'rsquare', filename: file,
    group: groups.groups.find(g => g.key === ch.group).id, icon: ch.icon, id: ch.id, order_index: ch.order,
    quest_links: [], quests: ch.quests.map(toQuest), subtitle: ch.subtitle ? [ch.subtitle] : undefined, title: ch.title
  };
  fs.writeFileSync(path.join(out, 'chapters', file + '.snbt'), snbt(body, 0) + '\n');
}
console.log(`Wrote ${chapters.length} chapters (${total} quests) and chapter_groups.snbt.`);
