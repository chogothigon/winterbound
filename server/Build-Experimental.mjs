// Build a download plan and authored overrides, never a redistribution of mod JARs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''));
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pack=read('pack.json'), inventory=read('mods.current.json'), overrides=read('release-overrides.json');
const target=path.join(root,'.winterbound/build',pack.version,'experimental-server');
const local=process.argv.includes('--stage-local')?path.join(root,'.winterbound/server-test/runtime'):null;
fs.mkdirSync(target,{recursive:true});
const mods=inventory.mods.filter(m=>m.installSide.server!==false).map(m=>({
  filename:m.filename,sha256:m.sha256,bytes:m.bytes,
  projectId:m.curseforge.projectId,fileId:m.curseforge.fileId,
  downloadUrl:m.additionalSource?.downloadUrl||m.curseforge.downloadUrl,
  installationReview:m.installSide.status,
  upstreamSideVerified:m.installSide.upstreamSideVerified===true,
  evidence:m.installSide.evidence
}));
for(const mod of mods) {
  if(path.basename(mod.filename)!==mod.filename||!/^https:\/\/(?:cdn\.modrinth\.com|edge\.forgecdn\.net|mediafilez\.forgecdn\.net|media\.forgecdn\.net)\//.test(mod.downloadUrl))throw Error(`Review artifact path/source: ${mod.filename}`);
}
const manifest={schemaVersion:1,packVersion:pack.version,status:'experimental-headless-candidate-not-release-approved',
  platform:{minecraft:pack.minecraft,forge:pack.forge,java:17},
  note:'Experimental install selections use publisher evidence, feature purpose and collective bootstrap tests. Omitted optional client features are not claimed incompatible. Some upstream sides remain unverified; two-client/Linux tests are required. Client distribution includes logical-server mods for singleplayer.',
  forge:read('server/forge-installer.json'),
  excludedClientArtifacts:inventory.mods.filter(m=>m.installSide.server===false).map(m=>m.filename),mods,
  overrides:overrides.files.filter(f=>f.targets.includes('server')).map(f=>({path:f.path,sha256:f.sha256}))};
fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(root,'server/experimental-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
for(const file of ['install-experimental.py','winterbound.service.example','README.md'])fs.copyFileSync(path.join(root,'server',file),path.join(target,file));
for(const f of manifest.overrides){
  if(f.path.includes('..')||path.isAbsolute(f.path))throw Error('Unsafe override');
  const src=path.join(root,f.path);if(hash(src)!==f.sha256)throw Error(`Override differs: ${f.path}`);
  const dest=path.join(target,'overrides',f.path);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest);
}
if(local){
  const modDir=path.join(local,'mods');fs.mkdirSync(modDir,{recursive:true});
  const names=new Set(mods.map(m=>m.filename));
  const stale=fs.readdirSync(modDir).filter(f=>f.endsWith('.jar')&&!names.has(f));
  if(stale.length)throw Error('Staged obsolete JARs need deliberate quarantine: '+stale.join(', '));
  for(const m of mods){const src=path.join(root,'mods',m.filename);if(hash(src)!==m.sha256)throw Error(`Local artifact differs: ${m.filename}`);const dest=path.join(modDir,m.filename);if(fs.existsSync(dest)&&hash(dest)!==m.sha256)throw Error('Refuse staged overwrite');fs.copyFileSync(src,dest);}
  for(const f of manifest.overrides){const dest=path.join(local,f.path);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f.path),dest);}
}
console.log(JSON.stringify({output:'.winterbound/build/'+pack.version+'/experimental-server',serverCandidates:mods.length,upstreamSideUnverified:mods.filter(m=>!m.upstreamSideVerified).length,excludedClientArtifacts:manifest.excludedClientArtifacts.length,overrides:manifest.overrides.length,localStaged:!!local}));
