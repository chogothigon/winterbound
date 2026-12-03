// WinterBound questbook builder (original). Source of truth: questbook/*.json (groups, ID ranges, chapters).
// Writes deterministic FTB Quests SNBT for the chapters it owns and validates the whole source.
// Usage: node tools/Build-Questbook.mjs            validate and write config/ftbquests/quests/{chapter_groups,chapters/*}.snbt
//        node tools/Build-Questbook.mjs --check    validate only (exit 1 on errors); used by tools/validate.mjs
// IDs are never generated: every chapter, quest, task and reward ID is written by hand in the source and must
// sit inside the chapter's allocated range in questbook/ids.json. Layouts (x, y) are authored, never recomputed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadQuestInputs } from './lib/quest-inputs.mjs';
import { validateQuestbook, QUEST_SHAPES, obsoleteChapters } from './lib/quest-validation.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'questbook');
const out = path.join(root, 'config/ftbquests/quests');
const input=loadQuestInputs(root);
const {ids,groups,chapters}=input;
const {errors,warnings,seen}=validateQuestbook(input);
const SHAPES=QUEST_SHAPES;
const expected=new Set(chapters.map(c=>c.file.replace(/\.json$/,'.snbt')));
for(const file of obsoleteChapters(chapters,fs.readdirSync(path.join(out,'chapters'))))errors.push('Obsolete/unowned chapter: '+file+'; close the client and quarantine it before rebuilding.');
if(process.argv.includes('--check'))for(const file of expected)if(!fs.existsSync(path.join(out,'chapters',file)))errors.push('Generated chapter missing: '+file+'; rebuild questbook.');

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
if (input.registries.staticScan) console.warn('WARN: registry presence includes a static JAR scan (local/winterbound/registry-static.json); run /wbdev dumpregistries before release.');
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
