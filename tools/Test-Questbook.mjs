// Negative fixtures exercise the production validator without editing live quest files.
import assert from 'node:assert/strict';
import {loadQuestInputs} from './lib/quest-inputs.mjs';
import {validateQuestbook,obsoleteChapters} from './lib/quest-validation.mjs';
const base=loadQuestInputs(process.cwd());
const results=[];
const check=(name,mutate,pattern)=>{
 const {registries,...rest}=base;const input=structuredClone(rest);input.registries={...registries};mutate(input);
 const errors=validateQuestbook(input).errors;
 if(pattern)assert(errors.some(e=>pattern.test(e)),name+': '+errors.join('\n'));
 else assert.deepEqual(errors,[],name);
 results.push(name);
};
check('all existing identities and fixed quest content remain valid',()=>{});
check('a quest ID cannot use its task interval',i=>{const c=i.chapters[0],q=c.quests[0],old=q.id;q.id=q.tasks[0].id;delete i.history.owners[old];i.ids.retiredIds.push(old);i.history.owners[q.id]='quest:'+c.range;},/reserved subrange/);
check('retired IDs cannot return',i=>i.ids.retiredIds.push(i.chapters[0].quests[0].id),/retired ID/);
check('allocated identities cannot silently disappear',i=>i.chapters[0].quests.splice(0,1),/disappeared without retirement/);
check('groups retain their original identity',i=>i.groups.groups[0].key='renamed',/ownership/);
check('new allocations cannot overlap old prefixes',i=>i.ids.allocations.storage.prefix=i.ids.prefix+'3',/Invalid allocation|Overlapping allocations/);
check('task and reward ranges cannot overlap',i=>i.ids.allocations.storage.reward=[4096,49151],/Overlapping ID kinds/);
check('campaign prerequisites must resolve to reserved milestones',i=>i.campaign.projects.winter_market.requires=['misspelled'],/unknown milestone/);
check('campaign dependency cycles fail',i=>i.campaign.projects.last_hearth.requires=['winter_market_raised'],/campaign cycle/);
check('duplicate stable milestones fail',i=>i.campaign.projects.winter_market.milestones[0].id='last_hearth_lit',/Duplicate milestone/);
check('personal prerequisites cannot gate shared progress',i=>{const q=i.chapters.flatMap(c=>c.quests).find(q=>q.scope==='community');q.deps=[i.chapters[0].quests[0].id];},/cannot depend on personal/);
check('community mirror tags and task IDs must agree',i=>{const q=i.chapters.flatMap(c=>c.quests).find(q=>q.scope==='community'&&!q.tasks[0].tags.includes('winterbound_great_bakery'));q.tasks[0].tags=['winterbound_great_bakery'];},/ambiguous|incorrect ledger mirror/);
check('community mirrors cannot pay duplicate quest rewards',i=>{const c=i.chapters.find(c=>c.range==='community'),q=c.quests.find(q=>q.scope==='community');q.rewards=[{id:'5A27C4B18E933201',type:'item',item:'minecraft:cookie',count:1}];i.history.owners[q.rewards[0].id]='reward:community';},/no quest rewards/);
check('quest dependency cycles fail',i=>{const qs=i.chapters[0].quests;qs[0].deps=[qs[1].id];qs[1].deps=[qs[0].id];},/quest cycle/);
check('generated dependency key cannot silently erase authored edges',i=>{i.chapters[0].quests[0].dependencies=['5A27C4B18E938001'];},/use deps in authored JSON/);
for(const [type,field,kind] of [['advancement','advancement','advancement'],['kill','entity','entity'],['dimension','dimension','dimension'],['stat','stat','stat']]){
 check('unavailable '+kind+' registry reference fails',i=>{i.registries[kind]=new Set(['minecraft:valid']);const t=i.chapters[0].quests[0].tasks[0];t.type=type;t[field]='minecraft:misspelled';if(type==='stat')t.value=1;},new RegExp('unavailable '+kind));
}
check('new project mirrors are accepted directly from campaign data',i=>{
 const prefix=i.ids.allocations.north.prefix;
 const c={file:'z_test_north.json',range:'north',group:'our_winter',id:prefix+'0000',icon:'minecraft:bread',order:9,title:'Test',quests:[{id:prefix+'0001',scope:'community',title:'Test station',x:0,y:0,description:['Fixture'],tasks:[{id:prefix+'1000',type:'custom',tags:['winterbound_test_station']}]}]};
 i.chapters.push(c);for(const [id,kind] of [[c.id,'chapter'],[c.quests[0].id,'quest'],[c.quests[0].tasks[0].id,'task']])i.history.owners[id]=kind+':north';
 i.campaign.projects.test_station={status:'implemented',act:'rebuilding_north',goal:50,requires:[],routes:{food:{tag:'winterbound:contrib/bakery',points:1,capPerDay:10}},milestones:[{id:'test_station_ready',at:50}],questTask:c.quests[0].tasks[0].id};i.campaign.projectOrder.push('test_station');
});
check('possession quests cannot yield Star Fragments',i=>{const q=i.chapters.flatMap(c=>c.quests).find(q=>q.tasks.some(t=>t.type==='item'));i.campaign.fragmentSources.frag_test={quest:q.id,category:'festive',combat:false,label:'Test'};},/not activity evidence/);
check('unverified advancements cannot yield Frost Tokens',i=>{const q=i.chapters.flatMap(c=>c.quests).find(q=>q.tasks.some(t=>t.type==='advancement'&&!i.campaign.activityAdvancements.includes(t.advancement)));i.campaign.frostTokens.test={quest:q.id,count:1};},/verified activity list/);
check('fragment projects accept no material routes',i=>{i.campaign.projects.star_fragments.routes={x:{tag:'winterbound:contrib/bakery',points:1,capPerDay:10}};},/no material routes/);
check('noncombat sources alone must reach the fragment goal',i=>{for(const f of Object.values(i.campaign.fragmentSources))f.combat=true;},/noncombat sources alone/);
check('one quest cannot yield two fragments',i=>{const a=i.campaign.fragmentSources;a.frag_dup={...a.frag_tf_hydra};},/only one fragment/);
check('boss participation tags must name a listed boss',i=>{i.chapters.find(c=>c.range==='twilight').quests.find(q=>q.tasks[0].type==='custom').tasks[0].tags=['winterbound_boss_unknown_beast'];},/unknown custom-task tag/);
check('a subtitle label must match the quest shape',i=>{const c=i.chapters.find(c=>c.quests.some(q=>q.scope==='personal'&&!q.stage));delete c.style;const q=c.quests.find(q=>q.scope==='personal'&&!q.stage);q.subtitle='Optional: a side trip';},/subtitle says Optional/);
check('style 2: a stage milestone subtitle is the stage name',i=>{const q=i.chapters.flatMap(c=>c.quests).find(q=>q.stage);q.subtitle='A big step';},/stage milestone subtitle/);
check('combat-gated prerequisites cannot be labelled noncombat',i=>{i.campaign.fragmentSources.frag_bs_alchemy.combat=false;},/labelled noncombat/);
const v2=i=>{const c=i.chapters.find(c=>c.quests.length>=4);c.style=2;return c;};
check('style 2: nodes need half a unit of clear space',i=>{const c=v2(i);const [a,b]=c.quests;b.x=a.x+1.3;b.y=a.y;delete a.size;delete b.size;},/nodes too close/);
check('a dependency may not be listed twice',i=>{const q=i.chapters.flatMap(c=>c.quests).find(q=>q.scope!=='community'&&(q.deps||[]).length);q.deps.push(q.deps[0]);},/dependency twice/);
check('a dependency already inherited is redundant',i=>{const all=i.chapters.flatMap(c=>c.quests);const by=new Map(all.map(q=>[q.id,q]));const q=all.find(q=>q.scope!=='community'&&(q.deps||[]).some(d=>(by.get(d)?.deps||[]).length));const parent=by.get(q.deps.find(d=>(by.get(d)?.deps||[]).length));q.deps.push(parent.deps[0]);},/already inherits/);
check('style 2: retired template headings fail',i=>{const c=v2(i);c.quests[0].description=['&lWhy:&r because.'];},/retired template/);
check('style 2: implementation words fail',i=>{const c=v2(i);c.quests[0].description=['The ledger records it.'];},/retired template/);
check('style 2: chapter titles drop group prefixes',i=>{const c=v2(i);c.title='&6Your Craft: Test';},/group prefix/);
check('style 2: staged chapters need all five milestones',i=>{const c=v2(i);c.stages=true;},/introduction milestone/);
assert.deepEqual(obsoleteChapters(base.chapters,['orphaned.snbt',base.chapters[0].file.replace('.json','.snbt'),'README.md']),['orphaned.snbt']);results.push('obsolete output files are reported');
console.log(`PASS: ${results.length} quest/campaign validation fixtures; original and expanded ID spaces remain separate.`);
