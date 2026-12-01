// Exercises the actual KubeJS ledger and event handlers with a small inventory/world adapter.
// This verifies deterministic logic and failure paths, not Forge or multiplayer correctness.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const handlers={};
class FakePlayer {}
const memory=()=>{const values=new Map();return {getString:k=>String(values.get(k)||''),putString:(k,v)=>values.set(k,String(v)),getBoolean:k=>values.get(k)===true,putBoolean:(k,v)=>values.set(k,v),getInt:k=>Number(values.get(k)||0),putInt:(k,v)=>values.set(k,Number(v))};};
const stack=(id='minecraft:air',count=0,tags=[])=>({id,count,maxStackSize:id==='test:single'?1:64,isEmpty(){return this.count===0;},shrink(n){this.count-=n;},copy(){return stack(this.id,this.count,tags);},hasTag:t=>tags.includes(t)});
const context=vm.createContext({global:{},Java:{loadClass:n=>{if(n.endsWith('FakePlayer'))return FakePlayer;throw Error(n);}},
 ServerEvents:{tags(){},recipes(){},commandRegistry(){}},BlockEvents:{rightClicked(){}},PlayerEvents:{loggedIn:f=>handlers.login=f},
 FTBQuestsEvents:{customTask(){},completed:f=>handlers.completed=f},Item:{exists:()=>true,of:(id,n=1)=>stack(id,n)},
 Text:{yellow:x=>x,green:x=>x,gold:x=>x,of:x=>x,gray:x=>x,aqua:x=>x},console:{info(){},error(){}}});
for(const file of ['25_campaign_definitions.js','30_progression_ledger.js'])vm.runInContext(fs.readFileSync('kubejs/server_scripts/'+file,'utf8'),context,{filename:file});
const api=vm.runInContext('({wbNewState,wbMigrate,wbSelfTest,wbSave,wbLoad,wbOfferPlan,wbContribute,wbDeliver,wbFulfillContract,wbContract,wbReconcile,wbPlayerEligibility,wbAccomplish})',context);
const results=[];
function test(name,fn){fn();results.push(name);}
const world=()=>({tickCount:20,day:0,persistentData:memory(),scoreboard:{getObjective:()=>null},overworld(){return {time:this.day*24000};},players:[]});
let identity=0;
const player=server=>{
 const slots=Array.from({length:36},()=>stack());
 const p={uuid:'test-'+(++identity),username:'test',server,persistentData:memory(),creative:false,spectator:false,
  isPlayer:()=>true,isCreative(){return this.creative;},isSpectator(){return this.spectator;},
  messages:[],tell(m){this.messages.push(String(m));},inventory:{getItem:i=>slots[i],getContainerSize:()=>36,setItem:(i,s)=>slots[i]=s},slots};
 Object.defineProperty(p,'mainHandItem',{get:()=>slots[0]});server.players.push(p);return p;
};
const clone=x=>JSON.parse(JSON.stringify(x));
test('existing ledger regression suite remains green',()=>{const r=api.wbSelfTest();assert.equal(r.length,47);assert.deepEqual(Array.from(r.filter(x=>x.startsWith('FAIL'))),[]);});
test('all new states use schema 3 and refuse future schemas',()=>{assert.equal(api.wbNewState().schema,3);assert.throws(()=>api.wbMigrate({schema:99}));});
test('legacy uncertain accomplishments wait for review, not credit',()=>{const s=api.wbMigrate({schema:2,accomplished:{a:{one:{s:'waiting'}}}});assert.equal(s.accomplished.a.one.s,'review');});
test('creative, spectator, fake and developer actors are ineligible',()=>{
 const s=world(),p=player(s);assert.equal(api.wbPlayerEligibility(s,p),null);
 p.creative=true;assert.match(api.wbPlayerEligibility(s,p),/Survival/);p.creative=false;p.spectator=true;assert.match(api.wbPlayerEligibility(s,p),/Survival/);p.spectator=false;
 const fake=Object.assign(new FakePlayer(),p);assert.match(api.wbPlayerEligibility(s,fake),/Automated/);
 s.scoreboard.getObjective=()=>({});assert.match(api.wbPlayerEligibility(s,p),/Developer/);
});
const unlocked=()=>{const s=api.wbNewState();s.projects.last_hearth={total:300,reached:{last_hearth_lit:1}};return s;};
test('ambiguous goods require project selection without consumption',()=>{
 const s=world(),p=player(s);p.slots[0]=stack('minecraft:cookie',32,['winterbound:contrib/festive','winterbound:contrib/bakery']);api.wbSave(s,unlocked());
 assert.equal(api.wbContribute(s,p),false);assert.equal(p.slots[0].count,32);assert(p.messages.some(m=>m.includes('Choose the intended project')));
});
test('a capped first route does not hide the only other eligible project',()=>{
 const s=world(),p=player(s),ledger=unlocked();ledger.routeDay[`${p.uuid}|winter_market|festive`]={w:0,n:150};
 const offer=api.wbOfferPlan(context.global.WB_CAMPAIGN,ledger,p.uuid,()=>true,16,0,null);
 // Restrict acceptance to the overlapping food routes, not unrelated alternative routes.
 const actual=api.wbOfferPlan(context.global.WB_CAMPAIGN,ledger,p.uuid,t=>['winterbound:contrib/festive','winterbound:contrib/bakery'].includes(t),16,0,null);
 assert.equal(actual.target.pid,'great_bakery');
 p.slots[0]=stack('minecraft:cookie',16,['winterbound:contrib/festive','winterbound:contrib/bakery']);api.wbSave(s,ledger);assert(api.wbContribute(s,p));assert.equal(api.wbLoad(s).projects.great_bakery.total,32);assert(p.messages.some(m=>m.includes('daily route cap')));
});
test('explicit capped selection never redirects or takes goods',()=>{
 const s=world(),p=player(s),ledger=unlocked();ledger.routeDay[`${p.uuid}|winter_market|festive`]={w:0,n:150};api.wbSave(s,ledger);p.slots[0]=stack('minecraft:cookie',16,['winterbound:contrib/festive','winterbound:contrib/bakery']);
 assert.equal(api.wbContribute(s,p,'winter_market'),false);assert.equal(p.slots[0].count,16);assert(!api.wbLoad(s).projects.great_bakery);
});
test('unknown explicit project and unreadable ledger preserve inventory',()=>{
 const s=world(),p=player(s);p.slots[0]=stack('minecraft:bread',16,['winterbound:contrib/bakery']);assert.equal(api.wbContribute(s,p,'typo'),false);assert.equal(p.slots[0].count,16);
 s.tickCount+=20;s.persistentData.putString('winterbound_campaign','broken');assert.equal(api.wbContribute(s,p),false);assert.equal(p.slots[0].count,16);assert.equal(s.persistentData.getString('winterbound_campaign'),'broken');
});
test('full-inventory contract consumes once and queues a reward without dropping it',()=>{
 const s=world(),p=player(s);p.slots.fill(null);for(let i=0;i<36;i++)p.slots[i]=stack('minecraft:stone',64);p.slots[0]=stack('minecraft:bread',64);
 assert(api.wbFulfillContract(s,p,'daily_bread'));assert.equal(p.slots[0].count,48);const ledger=api.wbLoad(s);assert.equal(ledger.ent[p.uuid]['contract:daily_bread:0:1'].s,'pending');
 s.tickCount+=20;assert.equal(api.wbFulfillContract(s,p,'daily_bread'),false);assert.equal(p.slots[0].count,48);
 p.slots[5]=stack();assert.equal(api.wbDeliver(s,p,ledger),1);assert.equal(p.slots[5].id,'lightmanscurrency:coin_copper');assert.equal(p.slots[5].count,2);assert.equal(api.wbDeliver(s,p,ledger),0);
});
test('reward snapshots survive config changes while pending',()=>{
 const s=api.wbNewState(),C=clone(context.global.WB_CAMPAIGN);assert(api.wbContract(C,s,'A','daily_bread',0));C.contracts.daily_bread.reward.count=60;assert.equal(s.ent.A['contract:daily_bread:0:1'].reward.count,2);
});
test('contract windows are monotonic and reconnect-safe',()=>{
 const C=context.global.WB_CAMPAIGN,s=api.wbNewState();assert(api.wbContract(C,s,'A','daily_bread',7));assert.equal(api.wbContract(C,s,'A','daily_bread',6),false);const again=api.wbMigrate(clone(s));assert.equal(api.wbContract(C,again,'A','daily_bread',7),false);assert(api.wbContract(C,again,'A','daily_bread',8));
});
test('multiple-stack rewards wait for all required inventory space',()=>{
 const s=world(),p=player(s),ledger=api.wbNewState();ledger.ent[p.uuid]={gift:{s:'pending',reward:{item:'test:single',count:2}}};
 for(let i=0;i<36;i++)p.slots[i]=stack('minecraft:stone',64);p.slots[0]=stack();assert.equal(api.wbDeliver(s,p,ledger),0);p.slots[1]=stack();assert.equal(api.wbDeliver(s,p,ledger),1);assert.equal(p.slots[0].id,'test:single');assert.equal(p.slots[1].id,'test:single');
});
test('interrupted insertion holds entitlement and never automatically reissues',()=>{
 const s=world(),p=player(s),ledger=api.wbNewState();ledger.ent[p.uuid]={gift:{s:'pending',reward:{item:'test:single',count:2}}};const set=p.inventory.setItem;let n=0;p.inventory.setItem=(i,item)=>{if(++n===2)throw Error('simulated interruption');set(i,item);};
 assert.equal(api.wbDeliver(s,p,ledger),0);assert.equal(ledger.ent[p.uuid].gift.s,'review');const restored=api.wbLoad(s);assert.equal(api.wbDeliver(s,p,restored),0);assert.equal(p.slots.filter(x=>x.id==='test:single').length,1);
});
test('creative claims leave pending entitlements untouched',()=>{
 const s=world(),p=player(s),ledger=api.wbNewState();p.creative=true;ledger.ent[p.uuid]={gift:{s:'pending',reward:{item:'minecraft:cookie',count:8}}};assert.equal(api.wbDeliver(s,p,ledger),0);assert.equal(ledger.ent[p.uuid].gift.s,'pending');
});
test('creative/editor completion cannot queue an accomplishment',()=>{
 const s=world(),p=player(s);p.creative=true;handlers.completed({getObject:()=>({getCodeString:()=>context.global.WB_CAMPAIGN.accomplishments.spirit_gifts.quest}),getPlayer:()=>p});assert.equal(s.persistentData.getString('winterbound_campaign'),'');
});
test('quest resets and team changes never duplicate UUID accomplishment credit',()=>{
 const s=world(),p=player(s),id=context.global.WB_CAMPAIGN.accomplishments.spirit_gifts.quest;p.persistentData.putInt('winterbound_gift_proof',3);
 const event={getObject:()=>({getCodeString:()=>id}),getPlayer:()=>p};handlers.completed(event);const first=api.wbLoad(s).projects.last_hearth.total;p.team='another';handlers.completed(event);assert.equal(api.wbLoad(s).projects.last_hearth.total,first);
});
test('gift giver credit requires recorded gift proof',()=>{
 const s=world(),p=player(s),id=context.global.WB_CAMPAIGN.accomplishments.spirit_gifts.quest;
 handlers.completed({getObject:()=>({getCodeString:()=>id}),getPlayer:()=>p});assert.equal(s.persistentData.getString('winterbound_campaign'),'');
});
test('daily contracts share a two-per-game-day budget; weekly contracts do not count',()=>{
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;assert.equal(C.contractDailyLimit,2);
 const fill=cid=>{const d=C.contracts[cid];p.slots[0]=stack(d.item,d.count);s.tickCount+=40;return api.wbFulfillContract(s,p,cid);};
 assert(fill('daily_bread'));assert(fill('daily_produce'));assert.equal(fill('daily_building'),false);assert.equal(p.slots[0].count,C.contracts.daily_building.count);
 assert(fill('weekly_festive'));s.day+=1;assert(fill('daily_building'));
});
test('northern railway opens only after market and bakery, accepts several routes and reaches its milestones',()=>{
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();st.projects.winter_market={total:400,reached:{winter_market_raised:1}};api.wbSave(s,st);
 const give=(id,n,tag)=>{p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;return api.wbContribute(s,p,'northern_railway');};
 assert.equal(give('create:track',10,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,10);
 const st2=api.wbLoad(s);st2.projects.great_bakery={total:450,reached:{great_bakery_open:1}};api.wbSave(s,st2);
 assert(give('create:track',80,'winterbound:contrib/railway_parts'));assert(give('minecraft:lantern',50,'winterbound:contrib/lighting'));
 assert.equal(api.wbLoad(s).projects.northern_railway.total,260);assert(api.wbLoad(s).projects.northern_railway.reached.northern_railway_surveyed);
 assert(give('winterbound:railway_ration',40,'winterbound:contrib/crew_food'));assert(give('ars_nouveau:source_gem',25,'winterbound:contrib/arcane'));
 assert(give('lightmanscurrency:coin_copper',40,'winterbound:contrib/coins'));assert.equal(p.slots[0].count,10);assert.equal(api.wbLoad(s).projects.northern_railway.total,510);
 assert(give('minecraft:stone_bricks',120,'winterbound:contrib/building'));
 const r=api.wbLoad(s).projects.northern_railway;assert.equal(r.total,600);assert(r.reached.northern_railway_connected);assert.equal(p.slots[0].count,30);
 assert.equal(give('create:track',8,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,8);
 assert.deepEqual(Array.from(C.projects.northern_observatory.requires),['northern_railway_connected']);
});
test('weekly contracts survive reload, refuse early/rollback windows and reopen after seven game days',()=>{
 const s=world(),p=player(s),cid='weekly_festive';const def=context.global.WB_CAMPAIGN.contracts[cid];
 p.slots[0]=stack(def.item,16);assert(api.wbFulfillContract(s,p,cid));
 s.day=6;s.tickCount+=20;assert.equal(api.wbFulfillContract(s,p,cid),false);assert.equal(p.slots[0].count,8);
 api.wbSave(s,api.wbMigrate(clone(api.wbLoad(s))));s.day=7;s.tickCount+=20;assert(api.wbFulfillContract(s,p,cid));
 p.slots[0]=stack(def.item,8);s.day=0;s.tickCount+=20;assert.equal(api.wbFulfillContract(s,p,cid),false);assert.equal(p.slots[0].count,8);
});
test('Act IV: observatory opens after the railway; guard and fragments after the observatory',()=>{
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();
 st.projects.winter_market={total:400,reached:{winter_market_raised:1}};st.projects.great_bakery={total:450,reached:{great_bakery_open:1}};api.wbSave(s,st);
 const give=(pid,id,n,tag)=>{p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;return api.wbContribute(s,p,pid);};
 assert.equal(give('northern_observatory','minecraft:glass',10,'winterbound:contrib/glass'),false);assert.equal(p.slots[0].count,10);
 const st2=api.wbLoad(s);st2.projects.northern_railway={total:600,reached:{northern_railway_surveyed:1,northern_railway_connected:2}};api.wbSave(s,st2);
 assert.equal(give('winter_guard','minecraft:shield',5,'winterbound:contrib/arms'),false);
 assert(give('northern_observatory','winterbound:star_lens',20,'winterbound:contrib/instruments'));assert.equal(api.wbLoad(s).projects.northern_observatory.total,120);assert.equal(p.slots[0].count,0);
 assert(give('northern_observatory','minecraft:book',40,'winterbound:contrib/library'));assert(give('northern_observatory','minecraft:amethyst_shard',20,'winterbound:contrib/discoveries'));
 assert(give('northern_observatory','ars_nouveau:source_gem',25,'winterbound:contrib/arcane'));assert(give('northern_observatory','minecraft:stone_bricks',120,'winterbound:contrib/masonry'));
 assert(give('northern_observatory','minecraft:glass',100,'winterbound:contrib/glass'));
 let o=api.wbLoad(s).projects.northern_observatory;assert(o.reached.northern_observatory_lens_ground!==undefined);assert.equal(o.total,600);assert(o.reached.northern_observatory_built!==undefined);
 const L=api.wbLoad(s);assert.equal(L.fragments.frag_community_observatory.s,'applied');assert.equal(L.projects.star_fragments.total,1);
 assert(give('winter_guard','minecraft:shield',20,'winterbound:contrib/arms'));assert.equal(api.wbLoad(s).projects.winter_guard.total,120);
 assert.equal(Object.keys(C.projects.star_fragments.routes).length,0);
});
test('fragment quests credit the first eligible finder once; creative completions never count',()=>{
 const s=world(),a=player(s),b=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();
 st.projects.northern_observatory={total:600,reached:{northern_observatory_built:1}};api.wbSave(s,st);
 const done=(pl,q)=>handlers.completed({getObject:()=>({getCodeString:()=>q}),getPlayer:()=>pl});
 b.creative=true;done(b,C.fragmentSources.frag_tf_hydra.quest);assert(!api.wbLoad(s).fragments.frag_tf_hydra);b.creative=false;
 done(a,C.fragmentSources.frag_tf_hydra.quest);let L=api.wbLoad(s);assert.equal(L.fragments.frag_tf_hydra.u,a.uuid);assert.equal(L.projects.star_fragments.total,1);
 done(b,C.fragmentSources.frag_tf_hydra.quest);L=api.wbLoad(s);assert.equal(L.fragments.frag_tf_hydra.u,a.uuid);assert.equal(L.projects.star_fragments.total,1);
 assert(L.ent[a.uuid]['frost:tf_hydra']);assert(L.ent[b.uuid]['frost:tf_hydra']);assert(!L.ent[b.uuid]['fragment:frag_tf_hydra']);
 done(a,C.fragmentSources.frag_tf_hydra.quest);L=api.wbLoad(s);assert.equal(Object.keys(L.ent[a.uuid]).filter(k=>k.startsWith('frost:')).length,1);
});
test('echoes found before the Observatory wait and apply in discovery order when it opens',()=>{
 const s=world(),a=player(s),C=context.global.WB_CAMPAIGN;api.wbSave(s,unlocked());
 const done=q=>handlers.completed({getObject:()=>({getCodeString:()=>q}),getPlayer:()=>a});
 done(C.fragmentSources.frag_bs_two_skies.quest);done(C.fragmentSources.frag_ow_deep_dark.quest);
 let L=api.wbLoad(s);assert.equal(L.fragments.frag_bs_two_skies.s,'waiting');assert(!L.projects.star_fragments);
 L.projects.winter_market={total:400,reached:{winter_market_raised:1}};L.projects.great_bakery={total:450,reached:{great_bakery_open:1}};L.projects.northern_railway={total:600,reached:{northern_railway_connected:1}};api.wbSave(s,L);
 const p=player(s);p.slots[0]=stack('winterbound:star_lens',100,['winterbound:contrib/instruments']);
 for(const [id,tag,n] of [['winterbound:star_lens','winterbound:contrib/instruments',20],['minecraft:book','winterbound:contrib/library',40],['minecraft:amethyst_shard','winterbound:contrib/discoveries',20],['ars_nouveau:source_gem','winterbound:contrib/arcane',25],['minecraft:stone_bricks','winterbound:contrib/masonry',120],['minecraft:glass','winterbound:contrib/glass',100]]){p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;assert(api.wbContribute(s,p,'northern_observatory'));}
 L=api.wbLoad(s);assert.equal(L.projects.star_fragments.total,3);assert.equal(L.fragments.frag_bs_two_skies.s,'applied');assert.equal(L.fragments.frag_ow_deep_dark.s,'applied');
 assert(L.ent[a.uuid]['fragment:frag_bs_two_skies']);
});
console.log(`PASS: ${results.length} progression scenarios plus 47 embedded ledger assertions. Integrated-client and multiplayer API acceptance remain separate.`);
