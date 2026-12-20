// Original shared quest/campaign validation, independent of FTB serialization and the live client.
const HEX=/^[0-9A-F]{16}$/;
const RESOURCE=/^[a-z0-9_.-]+:[a-z0-9_/.-]+$/;
export const QUEST_SHAPES={personal:'rsquare',optional:'circle',community:'diamond',mastery:'hexagon'};
export const obsoleteChapters=(chapters,files)=>{
 const expected=new Set(chapters.map(c=>c.file.replace(/\.json$/,'.snbt')));
 return files.filter(f=>f.endsWith('.snbt')&&!expected.has(f));
};
export function allocationFor(ids,key){
 if(ids.allocations?.[key])return ids.allocations[key];
 const digit=ids.ranges?.[key];
 if(!digit)return null;
 return {prefix:ids.prefix+digit,suffixDigits:3,chapter:0,quest:[1,255],task:[256,511],reward:[512,767],group:[1,255]};
}
export function validateQuestbook({ids,history,groups,chapters,campaign,registries={}}){
 const errors=[],warnings=[],seen=new Map(),allQuests=new Map(),milestones=new Map();
 const err=m=>errors.push(m);
 const resource=(value,kind,where)=>{
  if(kind==='item'&&value&&typeof value==='object'){ // item stack with NBT, e.g. a TaCZ gun icon or an Item Filters tag filter
   if(Object.keys(value).some(k=>!['id','Count','tag'].includes(k))||!value.tag||typeof value.tag!=='object'){err(`${where}: an item stack needs only id, Count and tag`);return;}
   value=value.id;
  }
  if(!RESOURCE.test(value||'')){err(`${where}: invalid ${kind} reference ${value}`);return;}
  const registry=registries[kind];
  if(registry&&!registry.has(value))err(`${where}: unavailable ${kind} ${value}`);
 };
 const claim=(id,kind,key,where,owner=kind+':'+key)=>{
  if(!HEX.test(id||'')){err(`${where}: invalid 16-digit ID ${id}`);return;}
  if(seen.has(id))err(`${where}: duplicate ID ${id}`);
  seen.set(id,owner);
  if((ids.retiredIds||[]).includes(id)||(ids.retiredPrefixes||[]).some(p=>id.startsWith(p)))err(`${where}: retired ID ${id}`);
  if(history?.owners?.[id]!==owner)err(`${where}: ID ownership must be registered as ${owner} (${id})`);
  const a=allocationFor(ids,key);
  if(!a||!id.startsWith(a.prefix)||a.prefix.length+a.suffixDigits!==16){err(`${where}: outside ${key} allocation`);return;}
  const suffix=parseInt(id.slice(a.prefix.length),16),interval=a[kind];
  if(kind==='chapter'?suffix!==a.chapter:!interval||suffix<interval[0]||suffix>interval[1])err(`${where}: ${kind} ID is outside its reserved subrange`);
 };
 const allocations=Object.keys({...ids.ranges,...ids.allocations}).filter(k=>!k.endsWith('_retired')).map(k=>({key:k,...allocationFor(ids,k)}));
 for(let i=0;i<allocations.length;i++){
  const a=allocations[i];
  if(!/^[0-9A-F]+$/.test(a.prefix)||a.prefix.length+a.suffixDigits!==16)err(`Invalid allocation ${a.key}`);
  for(let j=i+1;j<allocations.length;j++){const b=allocations[j];if(a.prefix.startsWith(b.prefix)||b.prefix.startsWith(a.prefix))err(`Overlapping allocations ${a.key}/${b.key}`);}
  const ranges=['quest','task','reward'].filter(k=>a[k]);
  for(const k of ranges){const r=a[k];if(r.length!==2||!r.every(Number.isInteger)||r[0]<1||r[0]>r[1]||r[1]>=16**a.suffixDigits)err(`Invalid ${k} interval in ${a.key}`);}
  for(let x=0;x<ranges.length;x++)for(let y=x+1;y<ranges.length;y++){const r=a[ranges[x]],s=a[ranges[y]];if(r[0]<=s[1]&&s[0]<=r[1])err(`Overlapping ID kinds in ${a.key}`);}
 }
 const groupKeys=new Set();
 for(const g of groups.groups){if(groupKeys.has(g.key))err(`Duplicate group key ${g.key}`);groupKeys.add(g.key);claim(g.id,'group','groups',`group ${g.key}`,'group:'+g.key);}
 const projects=campaign.projects||{};
 const acts=new Set();for(const act of campaign.acts||[]){if(acts.has(act.id))err(`Duplicate act ${act.id}`);acts.add(act.id);for(const pid of act.projects||[])if(!projects[pid])err(`${act.id}: unknown project ${pid}`);}
 for(const [pid,p] of Object.entries(projects)){
  if(!/^[a-z][a-z0-9_]*$/.test(pid))err(`Invalid project ID ${pid}`);
  if(!acts.has(p.act))err(`${pid}: unknown act ${p.act}`);
  if(!(p.goal>0))err(`${pid}: invalid goal`);
  const thresholds=new Set();
  for(const m of p.milestones||[]){if(milestones.has(m.id))err(`Duplicate milestone ID ${m.id}`);if(!/^[a-z][a-z0-9_]*$/.test(m.id))err(`Invalid milestone ID ${m.id}`);milestones.set(m.id,pid);if(m.at<=0||m.at>p.goal||thresholds.has(m.at))err(`${pid}: invalid milestone threshold ${m.id}`);thresholds.add(m.at);if(m.reward)resource(m.reward.item,'item',`milestone ${m.id}`);}
  for(const [route,r] of Object.entries(p.routes||{})){resource(r.tag,'itemTag',`${pid}/${route}`);if(!(r.points>0))err(`${pid}/${route}: invalid exchange`);if(r.capPerDay!==undefined)err(`${pid}/${route}: capPerDay was removed in RC3`);}
  if(p.status==='implemented'&&(!p.questTask||!(p.milestones||[]).length||(!['fragments','event'].includes(p.kind)&&!Object.keys(p.routes||{}).length)))err(`${pid}: incomplete implemented project`);
 }
 for(const [pid,p] of Object.entries(projects))for(const dep of p.requires||[])if(!milestones.has(dep))err(`${pid}: unknown milestone prerequisite ${dep}`);
 const cycles=(nodes,dependencies,label)=>{
  const visited=new Map();const visit=(id,trail)=>{if(visited.get(id)===2)return;if(visited.get(id)===1){err(`${label} cycle: ${[...trail,id].join(' -> ')}`);return;}visited.set(id,1);for(const d of dependencies(id))if(nodes.has(d))visit(d,[...trail,id]);visited.set(id,2);};for(const id of nodes)visit(id,[]);
 };
 cycles(new Set(Object.keys(projects)),id=>(projects[id].requires||[]).map(m=>milestones.get(m)).filter(Boolean),'campaign');
 const ordered=new Set();for(const id of campaign.projectOrder||[]){if(ordered.has(id)||projects[id]?.status!=='implemented')err(`Invalid active project order: ${id}`);ordered.add(id);}
 for(const [id,p] of Object.entries(projects))if(p.status==='implemented'&&!ordered.has(id))err(`${id}: implemented project missing from active order`);
 for(const [id,c] of Object.entries(campaign.contracts||{})){resource(c.item,'item',`contract ${id}`);resource(c.reward?.item,'item',`contract ${id} reward`);if(!/^[a-z][a-z0-9_]*$/.test(id)||![c.count,c.perWindow,c.reward?.count,c.windowDays||1].every(n=>Number.isInteger(n)&&n>0)||c.reward.count>64)err(`Invalid bounded contract ${id}`);}
 for(const [id,a] of Object.entries(campaign.activities||{}))if(!/^[a-z][a-z0-9_]*$/.test(id)||!projects[a.project]||!(a.points>0))err(`Invalid activity ${id}`);

 // 0.9.1 style and layout rules (docs/QUESTBOOK-STYLE.md). Chapters opt in with "style": 2.
 const BANNED=[/&l?Why:/i,/(^|\s|&l)Do:/,/&l?Expected:/i,/common mistake/i,/&l?Next:/,/custom task/i,/\bledger\b/i,/\bdetector\b/i,/\bcheckmark\b/i,/this quest is optional/i,/optional quest/i];
 const STAGES=['introduction','apprentice','specialist','expert','mastery'];
 const groupWords=/^(&[0-9a-fk-or])*(your craft|expedition|field guide)\s*:/i;
 const styleChecks=(q,qw)=>{
  const text=(q.description||[]).join('\n');
  for(const b of BANNED)if(b.test(text))err(`${qw}: description uses retired template/implementation wording ${b}`);
  if(/•/.test(q.subtitle||'')&&!q.stage)err(`${qw}: subtitle is a label list; write a hint or a place`);
  if(q.stage&&!STAGES.includes(q.stage))err(`${qw}: unknown stage ${q.stage}`);
 };
 const taskOwners=new Map(),mirrorCounts=new Map();
 for(const ch of chapters){
  const where=`chapter ${ch.file}`;claim(ch.id,'chapter',ch.range,where);const style2=ch.style===2;
  if(style2&&groupWords.test(ch.title||''))err(`${where}: chapter title repeats a group prefix`);
  // FTB text: '&' must start a formatting code (&0-9, &a-f, &k-o, &r) or be escaped as \&.
  const fmt=(t,w)=>{if(typeof t==='string'&&/(^|[^\\])&(?![0-9a-fk-orA-FK-OR])/.test(t))err(`${w}: unescaped '&' is not a formatting code`);};
  [ch.title,ch.subtitle].forEach(t=>fmt(t,where));for(const q of ch.quests||[])[q.title,q.subtitle,...(q.description||[]),...(q.tasks||[]).map(t=>t.title)].forEach(t=>fmt(t,`${ch.file} quest ${q.id}`));if(!groupKeys.has(ch.group))err(`${where}: unknown group`);if(ch.icon)resource(ch.icon,'item',where);
  for(const q of ch.quests||[]){
   const qw=`${ch.file} quest ${q.id} "${q.title}"`;const qr=q.range||ch.range;claim(q.id,'quest',qr,qw);allQuests.set(q.id,{...q,chapter:ch.file});
   if(!QUEST_SHAPES[q.scope]||(q.shape&&q.shape!==QUEST_SHAPES[q.scope]))err(`${qw}: invalid scope/shape`);
   {const lead=String(q.subtitle||'').match(/^(optional|mastery)\b/i);if(style2&&q.stage){const want=q.stage[0].toUpperCase()+q.stage.slice(1);if(q.subtitle!==want)err(`${qw}: stage milestone subtitle must be "${want}"`);}else if(lead&&(style2||lead[1].toLowerCase()!==q.scope))err(style2?`${qw}: subtitle starts with "${lead[1]}"; the shape already says it`:`${qw}: subtitle says ${lead[1]} but the shape says ${q.scope}`);}
   if(style2)styleChecks(q,qw);
   if(!q.description?.length||!q.tasks?.length)err(`${qw}: descriptions/tasks required`);
   if(q.dependencies!==undefined)err(`${qw}: use deps in authored JSON; dependencies is generated SNBT only`);
   if(!Number.isFinite(q.x)||!Number.isFinite(q.y)||q.size!==undefined&&!(q.size>0))err(`${qw}: invalid layout`);
   if(q.icon)resource(q.icon,'item',qw);
   let mirrors=0;
   for(const t of q.tasks||[]){
    claim(t.id,'task',qr,qw+' task');taskOwners.set(t.id,{quest:q,task:t});
    if(!['item','checkmark','custom','advancement','kill','dimension','biome','stat','location','observation','xp','structure'].includes(t.type))err(`${qw}: unsupported task type ${t.type}`);
    if(t.type==='item')resource(t.item,'item',qw);
    if(t.type==='advancement')resource(t.advancement,'advancement',qw);
    if(t.type==='kill')resource(t.entity,'entity',qw);
    if(t.type==='dimension')resource(t.dimension,'dimension',qw);
    if(t.type==='biome')resource(t.biome,'biome',qw);
    // Structures are not in the registry dump: syntax only (an ID or a #tag).
    if(t.type==='structure'&&!RESOURCE.test(String(t.structure||'').replace(/^#/,'')))err(`${qw}: invalid structure ${t.structure}`);
    if(t.type==='stat'){resource(t.stat,'stat',qw);if(!(t.value>0))err(`${qw}: stat target must be positive`);}
    if(t.type==='checkmark'&&!t.title)err(`${qw}: self-confirmation needs an honest title`);
    if(t.type==='custom'){
     const matches=Object.entries(projects).filter(([pid,p])=>p.questTask===t.id||(t.tags||[]).includes('winterbound_'+pid));
     if(matches.length>1)err(`${qw}: ambiguous campaign custom task`);
     if(matches.length){const [pid,p]=matches[0];mirrors++;mirrorCounts.set(pid,(mirrorCounts.get(pid)||0)+1);if(q.scope!=='community'||p.status!=='implemented'||t.id!==p.questTask||!(t.tags||[]).includes('winterbound_'+pid))err(`${qw}: incorrect ledger mirror for ${pid}`);}
     else for(const tag of t.tags||[])if(tag.startsWith('winterbound_')&&!registries.customTasks?.has(tag))err(`${qw}: unknown custom-task tag ${tag}`);
    }
   }
   if(q.scope==='community'&&(mirrors!==1||q.tasks.length!==1||(q.rewards||[]).length))err(`${qw}: community quest must contain one ledger mirror and no quest rewards`);
   for(const r of q.rewards||[]){claim(r.id,'reward',qr,qw+' reward');if(r.type==='item')resource(r.item,'item',qw);else err(`${qw}: unsupported reward ${r.type}`);if(!(r.count>0&&r.count<=64))err(`${qw}: reward count must be 1..64`);}
  }
  for(let i=0;i<ch.quests.length;i++)for(let j=i+1;j<ch.quests.length;j++){const a=ch.quests[i],b=ch.quests[j];if(Math.hypot(a.x-b.x,a.y-b.y)<((a.size||1)+(b.size||1))/2*0.9)err(`${ch.file}: overlapping nodes ${a.id}/${b.id}`);}
  if(style2){
   const box=(a,b)=>Math.max(Math.abs(a.x-b.x)-((a.size||1)+(b.size||1))/2,Math.abs(a.y-b.y)-((a.size||1)+(b.size||1))/2);
   for(let i=0;i<ch.quests.length;i++)for(let j=i+1;j<ch.quests.length;j++){const a=ch.quests[i],b=ch.quests[j],need=(a.stage||b.stage)?0.9:0.5;if(box(a,b)<need-1e-9)err(`${ch.file}: nodes too close (${box(a,b).toFixed(2)} < ${need}) ${a.id} "${a.title}" / ${b.id} "${b.title}"`);}
   const xs=ch.quests.map(q=>q.x),ys=ch.quests.map(q=>q.y);if(Math.max(...xs)-Math.min(...xs)>26||Math.max(...ys)-Math.min(...ys)>14)warnings.push(`${ch.file}: layout spans more than 26 x 14 units`);
   if(ch.stages){const st=ch.quests.filter(q=>q.stage);for(const name of STAGES){const n=st.filter(q=>q.stage===name);if(n.length!==1)err(`${ch.file}: needs exactly one ${name} milestone, found ${n.length}`);else if(!((n[0].size||1)>=1.5))err(`${ch.file}: ${name} milestone must be size 1.5 or larger`);}
    const order=STAGES.map(n=>st.find(q=>q.stage===n)).filter(Boolean);for(let k=1;k<order.length;k++)if(!(order[k].x>order[k-1].x))err(`${ch.file}: stage milestones must run left to right`);}
  }
  // A dependency line must not run through another quest node (it reads as a false prerequisite).
  {const by=new Map(ch.quests.map(q=>[q.id,q]));for(const q of ch.quests)for(const d of q.deps||[]){const a=by.get(d);if(!a)continue;const dx=q.x-a.x,dy=q.y-a.y,L=dx*dx+dy*dy;if(!L)continue;for(const m of ch.quests){if(m===q||m===a)continue;const t=((m.x-a.x)*dx+(m.y-a.y)*dy)/L;if(t<=0||t>=1)continue;if(Math.hypot(m.x-(a.x+t*dx),m.y-(a.y+t*dy))<0.7)err(`${ch.file}: dependency ${a.id}->${q.id} passes through ${m.id}`);}}}
 }
 for(const [id,q] of allQuests)for(const dep of q.deps||[]){if(!allQuests.has(dep))err(`${q.chapter}: missing dependency ${dep}`);else if(q.scope==='community'&&allQuests.get(dep).scope!=='community')err(`${q.chapter}: community progress cannot depend on personal quests`);}
 cycles(new Set(allQuests.keys()),id=>allQuests.get(id).deps||[],'quest');
 {const anc=new Map();const up=id=>{if(anc.has(id))return anc.get(id);anc.set(id,new Set());const out=new Set();for(const d of allQuests.get(id)?.deps||[]){out.add(d);for(const x of up(d))out.add(x);}anc.set(id,out);return out;};
  for(const [id,q] of allQuests){const ds=q.deps||[];if(new Set(ds).size!==ds.length)err(`${q.chapter}: quest ${id} lists a dependency twice`);
   if(q.scope!=='community')for(const d of ds)if(ds.some(e=>e!==d&&allQuests.has(e)&&up(e).has(d)))err(`${q.chapter}: quest ${id} lists ${d}, which it already inherits through another dependency`);}}
 for(const [pid,p] of Object.entries(projects))if(p.status==='implemented'){
  if(mirrorCounts.get(pid)!==1)err(`${pid}: implemented project needs exactly one community mirror`);
  const own=taskOwners.get(p.questTask);if(!own)err(`${pid}: campaign task ID is absent`);
  else for(const milestone of p.requires||[]){const parent=milestones.get(milestone),task=projects[parent]?.questTask;const parentQuest=taskOwners.get(task)?.quest.id;if(parentQuest&&!(own.quest.deps||[]).includes(parentQuest))err(`${pid}: quest graph omits campaign prerequisite ${parent}`);}
 }
 const accomplishmentQuests=new Set();
 for(const [key,a] of Object.entries(campaign.accomplishments||{})){
  if(accomplishmentQuests.has(a.quest))err(`${key}: duplicate accomplishment credit from one quest`);accomplishmentQuests.add(a.quest);
  if(!allQuests.has(a.quest))err(`${key}: accomplishment quest absent`);
  for(const pid of a.projects||[])if(!projects[pid])err(`${key}: unknown accomplishment project ${pid}`);
 }
 // Star Fragments and Frost Tokens may only come from server-observed evidence, never possession or self-confirmation.
 const activity=new Set(campaign.activityAdvancements||[]);
 const evidenceOnly=(label,questId)=>{const q=allQuests.get(questId);if(!q){err(`${label}: quest ${questId} absent`);return;}
  for(const t of q.tasks||[]){if(['item','checkmark','observation','xp'].includes(t.type))err(`${label}: ${t.type} task in ${questId} is not activity evidence`);
   if(t.type==='advancement'&&!activity.has(t.advancement))err(`${label}: advancement ${t.advancement} is not on the verified activity list`);}};
 const fragIds=new Set();
 for(const [id,f] of Object.entries(campaign.fragmentSources||{})){
  if(!/^frag_[a-z0-9_]+$/.test(id))err(`Invalid fragment source ${id}`);
  if(!!f.quest===!!f.milestone)err(`${id}: fragment source needs exactly one of quest or milestone`);
  if(f.quest){if(fragIds.has(f.quest))err(`${id}: one quest may yield only one fragment`);fragIds.add(f.quest);evidenceOnly(id,f.quest);}
  if(f.milestone&&!milestones.has(f.milestone))err(`${id}: unknown milestone ${f.milestone}`);
  if(!['twilight','skies','overworld','research','engineering','festive','community'].includes(f.category)||typeof f.combat!=='boolean'||!f.label)err(`${id}: category, combat flag and label required`);
 }
 // Shards of the Fallen Star (0.10): every source has exactly one world-wide tracker, and its `where` names the chapter
 // and quest that recover it, so the chat list and the book cannot drift from the quests.
 {const trackers=new Map();for(const [id,q] of allQuests)for(const t of q.tasks||[])for(const tag of t.tags||[]){const m=/^winterbound_shard_([a-z0-9_]+)$/.exec(tag);if(m){const fid='frag_'+m[1];if(trackers.has(fid))err(`${fid}: more than one shard tracker (${trackers.get(fid)}, ${id})`);trackers.set(fid,id);}}
  const chapterOf=new Map();for(const ch of chapters)for(const q of ch.quests||[])chapterOf.set(q.id,ch.title);
  const strip=s=>String(s||'').replace(/&[0-9a-fk-or]/gi,'').trim();
  const milestoneQuest=mid=>{const pid=milestones.get(mid);const task=projects[pid]?.questTask;return taskOwners.get(task)?.quest.id;};
  for(const [fid,f] of Object.entries(campaign.fragmentSources||{})){
   if(!trackers.has(fid))err(`${fid}: no shard tracker in the questbook`);
   if(!f.how||!f.where)err(`${fid}: how and where text required`);
   const qid=f.quest||milestoneQuest(f.milestone),q=allQuests.get(qid);
   if(q&&f.where&&f.where!==`${strip(chapterOf.get(qid))} > ${strip(q.title)}`)err(`${fid}: where says "${f.where}" but the quest is "${strip(chapterOf.get(qid))} > ${strip(q.title)}"`);
  }}
 // A source is only noncombat if neither it nor any prerequisite (transitively) needs a boss or kill task.
 const combatQuest=q=>(q.tasks||[]).some(t=>t.type==='kill'||(t.type==='custom'&&(t.tags||[]).some(x=>x.startsWith('winterbound_boss_'))));
 const gated=(id,seen=new Set())=>{if(seen.has(id))return false;seen.add(id);const q=allQuests.get(id);if(!q)return false;if(combatQuest(q))return true;return (q.deps||[]).some(d=>gated(d,seen));};
 for(const [id,f] of Object.entries(campaign.fragmentSources||{}))if(f.quest&&f.combat===false&&gated(f.quest))err(`${id}: labelled noncombat but its quest or a prerequisite requires a boss or kill task`);
 const fragProjects=Object.entries(projects).filter(([,p])=>p.kind==='fragments');
 for(const [pid,p] of fragProjects){const n=Object.keys(campaign.fragmentSources||{}).length,calm=Object.values(campaign.fragmentSources||{}).filter(f=>!f.combat).length;
  if(n<p.goal*2)err(`${pid}: needs at least twice as many sources as its goal`);if(calm<p.goal)err(`${pid}: noncombat sources alone must be able to reach the goal`);
  if(Object.keys(p.routes||{}).length)err(`${pid}: fragment projects accept no material routes`);}
 for(const [id,t] of Object.entries(campaign.frostTokens||{})){if(!/^[a-z][a-z0-9_]*$/.test(id)||!(t.count>=1&&t.count<=3))err(`Invalid frost token source ${id}`);evidenceOnly('token '+id,t.quest);}
 for(const [key,b] of Object.entries(campaign.bosses||{})){if(!/^[a-z][a-z0-9_]*$/.test(key))err(`Invalid boss key ${key}`);resource(b.entity,'entity','boss '+key);}
 for(const [id,owner] of Object.entries(history?.owners||{}))if(!seen.has(id)&&!(ids.retiredIds||[]).includes(id)&&!(ids.retiredPrefixes||[]).some(p=>id.startsWith(p)))err(`Previously allocated ${owner} ID disappeared without retirement: ${id}`);
 // RC4 navigation: every group lists its chapters in panel order; chapter group/order fields must agree with it.
 const listed=new Map();
 for(const g of groups.groups){
  if(!Array.isArray(g.chapters)||!g.chapters.length){err(`group ${g.key}: lists no chapters`);continue;}
  if(!/^(&[0-9a-fk-or])*[^&]{1,30}$/.test(g.title||''))err(`group ${g.key}: title must be 1-30 visible characters with at most a leading colour code`);
  const members=chapters.filter(c=>c.group===g.key).sort((a,b)=>a.order-b.order).map(c=>c.file.replace(/\.json$/,''));
  if(JSON.stringify(members)!==JSON.stringify(g.chapters))err(`group ${g.key}: chapters ${JSON.stringify(g.chapters)} do not match the chapter files ${JSON.stringify(members)}`);
  chapters.filter(c=>c.group===g.key).forEach(c=>{if(!Number.isInteger(c.order)||c.order<0||c.order>=g.chapters.length)err(`chapter ${c.file}: order ${c.order} is not 0-${g.chapters.length-1} in group ${g.key}`);});
  for(const stem of g.chapters){if(listed.has(stem))err(`chapter ${stem} listed in groups ${listed.get(stem)} and ${g.key}`);listed.set(stem,g.key);}
 }
 for(const c of chapters)if(!listed.has(c.file.replace(/\.json$/,'')))err(`chapter ${c.file} is in no group list`);
 // Clickable description lines (FTB raw JSON text, '{"' at the start): must parse, and a change_page link must target a quest.
 for(const c of chapters)for(const q of c.quests||[])for(const line of q.description||[]){
  if(!/^[{\[]\s*"/.test(line))continue;
  let j;try{j=JSON.parse(line);}catch(e){err(`${c.file} quest ${q.id}: description JSON does not parse`);continue;}
  for(const part of [].concat(j)){
   if(typeof part.text!=='string'||!part.text.trim())err(`${c.file} quest ${q.id}: link text missing`);
   const ce=part.clickEvent;if(!ce)continue;
   if(ce.action!=='change_page'||!allQuests.has(ce.value))err(`${c.file} quest ${q.id}: link must be change_page to an existing quest ID (${ce.value})`);
   else if(ce.value===q.id)err(`${c.file} quest ${q.id}: link points to itself`);
  }
 }
 for(const kind of ['item','advancement','entity','dimension','biome','stat'])if(!registries[kind])warnings.push(`${kind} registry unavailable; only reference syntax validated.`);
 return {errors,warnings,seen,allQuests};
}
