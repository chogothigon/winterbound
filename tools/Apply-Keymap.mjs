// Apply config/winterbound/keymap.json to config/defaultoptions/keybindings.txt (fresh-install defaults).
// --live also updates this instance's options.txt (close Minecraft first). --check reports conflicts only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keymap = JSON.parse(fs.readFileSync(path.join(root, 'config/winterbound/keymap.json'), 'utf8'));
const apply = (file, addMissing) => {
  const full = path.join(root, file);
  const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/).filter(l => l.length);
  const seen = new Set();
  const out = [];
  for (const line of lines) {
    const name = line.split(':')[0];
    if (keymap.remove.some(p => name.startsWith(p))) continue;
    if (keymap.set[name] !== undefined) {
      const value = file.endsWith('options.txt') ? keymap.set[name].replace(/:NONE$/, '') : keymap.set[name];
      out.push(`${name}:${value}`);
      seen.add(name);
    } else out.push(line);
  }
  if (addMissing) for (const [name, value] of Object.entries(keymap.set)) if (!seen.has(name)) out.push(`${name}:${value}`);
  return out;
};
const conflicts = lines => {
  const byKey = new Map();
  for (const l of lines) {
    if (!l.startsWith('key_')) continue;
    const [name, ...rest] = l.split(':');
    const key = rest.join(':').replace(/:NONE$/, '');
    if (key.startsWith('key.keyboard.unknown')) continue;
    byKey.set(key, [...(byKey.get(key) || []), name.slice(4)]);
  }
  return [...byKey].filter(([, v]) => v.length > 1).map(([k, v]) => `${k}: ${v.join(', ')}`);
};
const target = 'config/defaultoptions/keybindings.txt';
const result = apply(target, true);
if (process.argv.includes('--check')) { console.log(conflicts(result).join('\n')); process.exit(0); }
fs.writeFileSync(path.join(root, target), result.join('\n') + '\n');
if (process.argv.includes('--live')) {
  const opts = apply('options.txt', false);
  fs.writeFileSync(path.join(root, 'options.txt'), opts.join('\n') + '\n');
}
console.log(`Applied ${Object.keys(keymap.set).length} bindings to ${target}${process.argv.includes('--live') ? ' and options.txt' : ''}.`);
