// Publish only registry references used by authored quest/campaign source, never runtime/player state.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {loadQuestInputs} from './lib/quest-inputs.mjs';
import {validateQuestbook} from './lib/quest-validation.mjs';
const root=process.cwd(), local='local/winterbound/registry-references.json';
if(!fs.existsSync(local))throw Error('Run /wbdev dumpregistries in the current integrated client first.');
const dump=JSON.parse(fs.readFileSync(local,'utf8'));
const input=loadQuestInputs(root), used={};
for(const [kind,values] of Object.entries(dump.registries)){
 const known=new Set(values);used[kind]=new Set();
 input.registries[kind]={has(value){used[kind].add(value);return known.has(value);}};
}
const result=validateQuestbook(input);
if(result.errors.length)throw Error(result.errors.join('\n'));
const evidence={schemaVersion:1,observedAt:fs.statSync(local).mtime.toISOString().slice(0,10),environment:'Java 17, Minecraft 1.20.1, Forge 47.4.6 integrated client; registry presence only, not gameplay compatibility',
 inventorySha256:crypto.createHash('sha256').update(fs.readFileSync('mods.current.json')).digest('hex'),
 registries:Object.fromEntries(Object.entries(used).map(([kind,refs])=>[kind,[...refs].sort()]))};
fs.writeFileSync('questbook/registry-evidence.json',JSON.stringify(evidence,null,2)+'\n');
console.log('Published authored registry references:',Object.fromEntries(Object.entries(used).map(([k,v])=>[k,v.size])));
