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
for(const file of ['25_campaign_definitions.js','26_contribution_values.js','30_progression_ledger.js'])vm.runInContext(fs.readFileSync('kubejs/server_scripts/'+file,'utf8'),context,{filename:file});
const api=vm.runInContext('({wbSetProfile,wbIsOpen,wbGoalOf:(st,pid)=>wbGoal(wbC(),st,pid),wbNewState,wbMigrate,wbSelfTest,wbSave,wbLoad,wbOfferPlan,wbContribute,wbDeliver,wbFulfillContract,wbContract,wbReconcile,wbPlayerEligibility,wbAccomplish,wbGiftEligible:(st,u,p)=>wbGiftEligible(wbC(),st,u,p),wbGrantGifts:(st,u)=>wbGrantGifts(wbC(),st,u),wbDeliveryItems:(st,p)=>wbDeliveryItems(wbC(),st,p),wbDeliveryState:(st,p)=>wbDeliveryState(wbC(),st,p),wbCollectRefusal:(st,u,p,h)=>wbCollectRefusal(wbC(),st,u,p,h),wbMarkCollected,wbBeginCollect,wbResolveCollect,wbSeen,wbAddPoints:(st,u,p,n)=>wbAddPoints(wbC(),st,u,p,n,0,{k:"test"}),C:wbC()})',context);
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
test('existing ledger regression suite remains green',()=>{const r=api.wbSelfTest();assert.equal(r.length,57);assert.deepEqual(Array.from(r.filter(x=>x.startsWith('FAIL'))),[]);});
test('all new states use schema 4, a stored profile, and refuse future schemas',()=>{assert.equal(api.wbNewState().schema,4);assert.equal(api.wbNewState().flags.profile,'standard');assert.throws(()=>api.wbMigrate({schema:99}));});
test('legacy uncertain accomplishments wait for review, not credit',()=>{const s=api.wbMigrate({schema:2,accomplished:{a:{one:{s:'waiting'}}}});assert.equal(s.accomplished.a.one.s,'review');});
test('creative, spectator, fake and developer actors are ineligible',()=>{
 const s=world(),p=player(s);assert.equal(api.wbPlayerEligibility(s,p),null);
 p.creative=true;assert.match(api.wbPlayerEligibility(s,p),/Survival/);p.creative=false;p.spectator=true;assert.match(api.wbPlayerEligibility(s,p),/Survival/);p.spectator=false;
 const fake=Object.assign(new FakePlayer(),p);assert.match(api.wbPlayerEligibility(s,fake),/Automated/);
 s.scoreboard.getObjective=()=>({});assert.match(api.wbPlayerEligibility(s,p),/Developer/);
});
const unlocked=()=>{const s=api.wbNewState();s.projects.last_hearth={total:600,reached:{last_hearth_lit:1}};return s;};
// Fill the Observatory through several routes over several game days (each route is share-limited).
const fillObservatory=(s,p)=>{
 const kinds=[['winterbound:star_lens','winterbound:contrib/instruments',64],['minecraft:book','winterbound:contrib/library',64],['minecraft:echo_shard','winterbound:contrib/discoveries',13],['ars_nouveau:source_gem','winterbound:contrib/arcane',50],['minecraft:bricks','winterbound:contrib/masonry',37],['minecraft:glass','winterbound:contrib/glass',120]];
 for(let d=0;d<12&&!api.wbLoad(s).projects.northern_observatory?.reached?.northern_observatory_built;d++){s.day+=1;for(const [id,tag,n] of kinds){p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;api.wbContribute(s,p,'northern_observatory');}}
};
test('ambiguous goods require project selection without consumption',()=>{
 const s=world(),p=player(s);p.slots[0]=stack('minecraft:cookie',32,['winterbound:contrib/festive','winterbound:contrib/bakery']);api.wbSave(s,unlocked());
 assert.equal(api.wbContribute(s,p),false);assert.equal(p.slots[0].count,32);assert(p.messages.some(m=>m.includes('Choose the intended project')));
});
test('a capped first route does not hide the only other eligible project',()=>{
 const s=world(),p=player(s),ledger=unlocked();ledger.routeDay[`${p.uuid}|winter_market|festive`]={w:0,n:300};
 const offer=api.wbOfferPlan(context.global.WB_CAMPAIGN,ledger,p.uuid,()=>true,16,0,null);
 // Restrict acceptance to the overlapping food routes, not unrelated alternative routes.
 const actual=api.wbOfferPlan(context.global.WB_CAMPAIGN,ledger,p.uuid,t=>['winterbound:contrib/festive','winterbound:contrib/bakery'].includes(t),16,0,null);
 assert.equal(actual.target.pid,'great_bakery');
 p.slots[0]=stack('minecraft:cookie',16,['winterbound:contrib/festive','winterbound:contrib/bakery']);api.wbSave(s,ledger);assert(api.wbContribute(s,p));assert.equal(api.wbLoad(s).projects.great_bakery.total,16);assert(p.messages.some(m=>m.includes('daily route cap')));
});
test('explicit capped selection never redirects or takes goods',()=>{
 const s=world(),p=player(s),ledger=unlocked();ledger.routeDay[`${p.uuid}|winter_market|festive`]={w:0,n:300};api.wbSave(s,ledger);p.slots[0]=stack('minecraft:cookie',16,['winterbound:contrib/festive','winterbound:contrib/bakery']);
 assert.equal(api.wbContribute(s,p,'winter_market'),false);assert.equal(p.slots[0].count,16);assert(!api.wbLoad(s).projects.great_bakery);
});
test('unknown explicit project and unreadable ledger preserve inventory',()=>{
 const s=world(),p=player(s);p.slots[0]=stack('minecraft:bread',16,['winterbound:contrib/bakery']);assert.equal(api.wbContribute(s,p,'typo'),false);assert.equal(p.slots[0].count,16);
 s.tickCount+=20;s.persistentData.putString('winterbound_campaign','broken');assert.equal(api.wbContribute(s,p),false);assert.equal(p.slots[0].count,16);assert.equal(s.persistentData.getString('winterbound_campaign'),'broken');
});
test('full-inventory contract consumes once and queues a reward without dropping it',()=>{
 const s=world(),p=player(s);p.slots.fill(null);for(let i=0;i<36;i++)p.slots[i]=stack('minecraft:stone',64);p.slots[0]=stack('minecraft:bread',64);
 assert(api.wbFulfillContract(s,p,'daily_bread'));assert.equal(p.slots[0].count,48);const ledger=api.wbLoad(s);assert.equal(ledger.ent[p.uuid]['contract:daily_bread:0@3:1'].s,'pending');
 s.tickCount+=20;assert.equal(api.wbFulfillContract(s,p,'daily_bread'),false);assert.equal(p.slots[0].count,48);
 p.slots[5]=stack();assert.equal(api.wbDeliver(s,p,ledger),1);assert.equal(p.slots[5].id,'lightmanscurrency:coin_copper');assert.equal(p.slots[5].count,2);assert.equal(api.wbDeliver(s,p,ledger),0);
});
test('reward snapshots survive config changes while pending',()=>{
 const s=api.wbNewState(),C=clone(context.global.WB_CAMPAIGN);assert(api.wbContract(C,s,'A','daily_bread',0));C.contracts.daily_bread.reward.count=60;assert.equal(s.ent.A['contract:daily_bread:0@3:1'].reward.count,2);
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
test('chocolate-line share needs a mixer the player placed (journey shortcut 1)',()=>{
 const s=world(),p=player(s),id=context.global.WB_CAMPAIGN.accomplishments.engineering_mixer.quest;
 assert.equal(context.global.WB_CAMPAIGN.accomplishments.engineering_mixer.proofKey,'winterbound_mixer_proof');
 const event={getObject:()=>({getCodeString:()=>id}),getPlayer:()=>p};const sum=()=>{const st=api.wbLoad(s);return st&&st.projects?Object.values(st.projects).reduce((a,x)=>a+(x&&x.total||0),0):0};const before=sum();handlers.completed(event);
 assert.equal(sum(),before);
 p.persistentData.putInt('winterbound_mixer_proof',1);handlers.completed(event);assert.ok(sum()>before);
});
test('quest resets and team changes never duplicate UUID accomplishment credit',()=>{
 const s=world(),p=player(s),id=context.global.WB_CAMPAIGN.accomplishments.spirit_gifts.quest;p.persistentData.putInt('winterbound_gift_proof',3);
 const event={getObject:()=>({getCodeString:()=>id}),getPlayer:()=>p};handlers.completed(event);const first=api.wbLoad(s).projects.last_hearth.total;p.team='another';handlers.completed(event);assert.equal(api.wbLoad(s).projects.last_hearth.total,first);
});
test('gift giver credit requires recorded gift proof',()=>{
 const s=world(),p=player(s),id=context.global.WB_CAMPAIGN.accomplishments.spirit_gifts.quest;
 handlers.completed({getObject:()=>({getCodeString:()=>id}),getPlayer:()=>p});assert.equal(s.persistentData.getString('winterbound_campaign'),'');
});
test('short contracts share a two-per-window budget (three game days); weekly contracts do not count',()=>{
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;assert.equal(C.contractDailyLimit,2);
 const fill=cid=>{const d=C.contracts[cid];p.slots[0]=stack(d.item,d.count);s.tickCount+=40;return api.wbFulfillContract(s,p,cid);};
 assert(fill('daily_bread'));assert(fill('daily_produce'));assert.equal(fill('daily_building'),false);assert.equal(p.slots[0].count,C.contracts.daily_building.count);
 assert(fill('weekly_festive'));s.day+=1;assert.equal(fill('daily_building'),false);s.day+=2;assert(fill('daily_building'));
});
test('contract pay is capped per player at 18 HC per seven game days and the refusal takes nothing',()=>{
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;assert.deepEqual({...C.contractCoinCap},{windowDays:7,coins:18});
 const fill=cid=>{const d=C.contracts[cid];p.slots[0]=stack(d.item,d.count);s.tickCount+=40;return api.wbFulfillContract(s,p,cid);};
 // days 0-6: weekly 6 + 4, short window 0: 3 + 3 (16 HC); short window 3 would add 3 more (19) and is refused.
 assert(fill('weekly_festive'));assert(fill('weekly_expedition'));assert(fill('daily_workshop'));assert(fill('daily_source'));
 s.day=3;assert.equal(fill('daily_workshop'),false);assert.equal(p.slots[0].count,C.contracts.daily_workshop.count);assert(p.messages.some(m=>m.includes("this week's contract pay")));
 assert(fill('daily_bread'),'a 2-HC contract still fits (18)');assert.equal(fill('daily_produce'),false);
 s.day=7;assert(fill('daily_workshop'),'the next seven-day span pays again');
 // Worst case over a long run: never above 18 HC per 7 game days (2 h 20 min), i.e. under 8 HC per player-hour.
 const t=world(),q=player(t);let paid=0;const all=Object.keys(C.contracts).filter(c=>!C.contracts[c].requires);
 for(t.day=0;t.day<70;t.day++)for(const cid of all){const d=C.contracts[cid];q.slots[0]=stack(d.item,d.count);t.tickCount+=40;if(api.wbFulfillContract(t,q,cid)){paid+=d.reward.count;}}
 assert(paid<=180,`paid ${paid} over 70 game days`);assert(paid/(70*20/60)<8);
});
test('northern railway opens only after market and bakery, values items by effort, bounds each route and reaches its milestones',()=>{
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();st.projects.winter_market={total:1600,reached:{winter_market_raised:1}};api.wbSave(s,st);
 const give=(id,n,tag)=>{p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;return api.wbContribute(s,p,'northern_railway');};
 assert.equal(give('create:track',10,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,10);
 const st2=api.wbLoad(s);st2.projects.great_bakery={total:1800,reached:{great_bakery_open:1}};api.wbSave(s,st2);
 assert(give('create:track',64,'winterbound:contrib/railway_parts'));assert.equal(api.wbLoad(s).projects.northern_railway.total,192);
 assert(give('create:track_station',64,'winterbound:contrib/railway_parts'));assert.equal(p.slots[0].count,49);
 assert.equal(api.wbLoad(s).projects.northern_railway.total,492);
 // Daily cap reached for rails today; a new game day reopens it until the rails share (45% of 4000) is full.
 assert.equal(give('create:track_station',8,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,8);assert(p.messages.some(m=>m.includes('daily route cap')));
 for(let d=1;d<=3;d++){s.day=d;give('create:track_station',64,'winterbound:contrib/railway_parts');}
 let r=api.wbLoad(s).projects.northern_railway;assert.equal(r.routes.rails,1792);assert(r.reached.northern_railway_surveyed);
 s.day=4;assert(give('create:track',8,'winterbound:contrib/railway_parts'));assert.equal(p.slots[0].count,6);assert.equal(api.wbLoad(s).projects.northern_railway.routes.rails,1798);
 assert.equal(give('create:track',8,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,8);assert(p.messages.some(m=>m.includes('has all it can use')));
 // Plain bread is no longer accepted as crew food.
 p.slots[0]=stack('minecraft:bread',16,['winterbound:contrib/bakery']);s.tickCount+=40;assert.equal(api.wbContribute(s,p,'northern_railway'),false);assert.equal(p.slots[0].count,16);
 assert(give('winterbound:railway_ration',64,'winterbound:contrib/crew_food'));assert(give('minecraft:lantern',64,'winterbound:contrib/lighting'));
 assert(give('ars_nouveau:source_gem',40,'winterbound:contrib/arcane'));assert(give('lightmanscurrency:coin_copper',40,'winterbound:contrib/coins'));assert.equal(p.slots[0].count,10);
 assert.equal(api.wbLoad(s).projects.northern_railway.total,1798+256+256+240+30);
 for(let d=5;d<=7;d++){s.day=d;give('minecraft:stone_bricks',150,'winterbound:contrib/building');give('winterbound:railway_ration',64,'winterbound:contrib/crew_food');give('minecraft:lantern',64,'winterbound:contrib/lighting');give('ars_nouveau:source_gem',40,'winterbound:contrib/arcane');}
 r=api.wbLoad(s).projects.northern_railway;assert.equal(r.total,4000);assert(r.reached.northern_railway_connected);
 assert(r.routes.crews<=1000&&r.routes.lights<=1000&&r.routes.wards<=800&&r.routes.stations<=1200);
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
 st.projects.winter_market={total:1600,reached:{winter_market_raised:1}};st.projects.great_bakery={total:1800,reached:{great_bakery_open:1}};api.wbSave(s,st);
 const give=(pid,id,n,tag)=>{p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;return api.wbContribute(s,p,pid);};
 assert.equal(give('northern_observatory','minecraft:glass',10,'winterbound:contrib/glass'),false);assert.equal(p.slots[0].count,10);
 const st2=api.wbLoad(s);st2.projects.northern_railway={total:4000,reached:{northern_railway_surveyed:1,northern_railway_connected:2}};api.wbSave(s,st2);
 assert.equal(give('winter_guard','minecraft:shield',5,'winterbound:contrib/arms'),false);
 assert(give('northern_observatory','winterbound:star_lens',20,'winterbound:contrib/instruments'));assert.equal(api.wbLoad(s).projects.northern_observatory.total,240);assert.equal(p.slots[0].count,0);
 fillObservatory(s,p);
 let o=api.wbLoad(s).projects.northern_observatory;assert(o.reached.northern_observatory_lens_ground!==undefined);assert.equal(o.total,4500);assert(o.reached.northern_observatory_built!==undefined);
 const L=api.wbLoad(s);assert.equal(L.fragments.frag_community_observatory.s,'applied');assert.equal(L.projects.star_fragments.total,1);
 assert(give('winter_guard','minecraft:shield',20,'winterbound:contrib/arms'));assert.equal(api.wbLoad(s).projects.winter_guard.total,200);
 assert.equal(Object.keys(C.projects.star_fragments.routes).length,0);
});
test('every project can be finished without any one specialist route',()=>{
 const C=context.global.WB_CAMPAIGN;
 for(const [pid,d] of Object.entries(C.projects)){const routes=Object.values(d.routes||{});if(!routes.length)continue;
  const total=routes.reduce((a,r)=>a+r.maxShare,0);assert(routes.every(r=>r.maxShare>0&&r.maxShare<1),pid+' shares');
  for(const role of new Set(routes.map(r=>r.role).filter(Boolean)))assert(total-routes.filter(r=>r.role===role).reduce((a,r)=>a+r.maxShare,0)>=1,pid+' without '+role);
  for(const r of routes)assert(total-r.maxShare>=0.9,pid+' depends on one route');}
});
test('every contribution item with a route has an effort value or a deliberate fallback',()=>{
 const V=context.global.WB_VALUES;assert(Object.values(V.items).every(v=>Number.isInteger(v)&&v>0));assert(V.items['minecraft:oak_log']===undefined);
 assert(V.tags.find(t=>t[0]==='#minecraft:logs')[1]>V.tags.find(t=>t[0]==='#minecraft:planks')[1]);assert(V.items['minecraft:glass']>V.items['minecraft:glass_pane']);
 assert(V.items['create:precision_mechanism']>V.items['create:cogwheel']*10);
});
test('campaign profiles scale goals; choosing a profile never reopens or erases progress',()=>{
 const s=world(),C=context.global.WB_CAMPAIGN;const L=unlocked();L.projects.winter_market={total:900,reached:{},routes:{}};api.wbSave(s,L);
 assert.equal(api.wbGoalOf(L,'winter_market'),1600);
 const small=api.wbLoad(s);assert.equal(api.wbSetProfile(C,small,'small',0),'changed');assert.equal(api.wbGoalOf(small,'winter_market'),900);assert(small.projects.winter_market.reached.winter_market_raised!==undefined);
 assert.equal(api.wbSetProfile(C,small,'large',1),'changed');assert.equal(api.wbGoalOf(small,'winter_market'),2300);assert.equal(api.wbIsOpen(C,small,'winter_market'),false);assert.equal(small.projects.winter_market.total,900);
 assert.equal(api.wbGoalOf(small,'star_fragments'),14);assert.equal(api.wbGoalOf(small,'longest_night'),1);
});
test('fragment quests credit the first eligible finder once; creative completions never count',()=>{
 const s=world(),a=player(s),b=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();
 st.projects.northern_observatory={total:4500,reached:{northern_observatory_built:1}};api.wbSave(s,st);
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
 L.projects.winter_market={total:1600,reached:{winter_market_raised:1}};L.projects.great_bakery={total:1800,reached:{great_bakery_open:1}};L.projects.northern_railway={total:4000,reached:{northern_railway_connected:1}};api.wbSave(s,L);
 fillObservatory(s,player(s));
 L=api.wbLoad(s);assert.equal(L.projects.star_fragments.total,3);assert.equal(L.fragments.frag_bs_two_skies.s,'applied');assert.equal(L.fragments.frag_ow_deep_dark.s,'applied');
 assert(L.ent[a.uuid]['fragment:frag_bs_two_skies']);
});
// ---- 0.10: construction deliveries and personal gifts -------------------------------------------------------------
test('Last Hearth delivery returns 25-40% of its value, scales with the profile, and is collected once by a helper or the host',()=>{
 const st=api.wbNewState(),C=api.C,V=context.global.WB_VALUES;
 const value=items=>items.reduce((t,e)=>t+e.count*(V.items[e.item]||(e.item.endsWith('_log')?4:e.item==='minecraft:campfire'?6:1)),0);
 const std=api.wbDeliveryItems(st,'last_hearth');const share=value(std)/C.projects.last_hearth.goal;
 assert(share>=0.25&&share<=0.40,'share '+share);
 st.flags.profile='solo';const solo=api.wbDeliveryItems(st,'last_hearth');assert(solo.every((e,i)=>e.count>=1&&e.count<=std[i].count));st.flags.profile='standard';
 assert.equal(api.wbDeliveryState(st,'last_hearth'),'waiting');assert.equal(api.wbCollectRefusal(st,'A','last_hearth',true),'waiting');
 api.wbAddPoints(st,'A','last_hearth',600);assert.equal(api.wbDeliveryState(st,'last_hearth'),'ready');
 assert.equal(api.wbCollectRefusal(st,'B','last_hearth',false),'helpers');assert.equal(api.wbCollectRefusal(st,'B','last_hearth',true),null);assert.equal(api.wbCollectRefusal(st,'A','last_hearth',false),null);
 api.wbMarkCollected(st,'last_hearth','A');assert.equal(api.wbCollectRefusal(st,'A','last_hearth',true),'collected');assert.equal(api.wbDeliveryState(st,'winter_market'),'waiting');
});
test('an interrupted collection is never reissued automatically; the host confirms or reissues it once',()=>{
 const st=api.wbNewState();api.wbAddPoints(st,'A','winter_market',1600);assert.equal(api.wbDeliveryState(st,'winter_market'),'ready');
 api.wbBeginCollect(st,'winter_market','A',7);assert.equal(api.wbDeliveryState(st,'winter_market'),'interrupted');
 assert.equal(api.wbCollectRefusal(st,'A','winter_market',true),'interrupted','not even the host collects again without review');
 assert.equal(api.wbResolveCollect(st,'winter_market','HOST','reissue'),true);assert.equal(api.wbDeliveryState(st,'winter_market'),'ready');
 assert.equal(api.wbResolveCollect(st,'winter_market','HOST','reissue'),false,'nothing left to review');
 api.wbBeginCollect(st,'winter_market','A',7);api.wbResolveCollect(st,'winter_market','HOST','confirm');assert.equal(api.wbDeliveryState(st,'winter_market'),'collected');
 api.wbBeginCollect(st,'great_bakery','A',3);api.wbMarkCollected(st,'great_bakery','A');assert.equal(api.wbDeliveryState(st,'great_bakery'),'collected');
});
test('every material project has one delivery worth 25-40% of its goal, every item valued, and a small personal gift',()=>{
 const C=api.C,V=context.global.WB_VALUES,st=api.wbNewState();
 const val=id=>{if(V.items[id]!=null)return V.items[id];if(/_log$/.test(id))return 4;if(/_wool$/.test(id))return 2;if(id==='minecraft:campfire')return 6;return null;};
 for(const [pid,p] of Object.entries(C.projects)){
  const material=p.kind!=='event'&&p.kind!=='fragments';
  assert.equal(!!p.delivery,material,pid+': delivery presence');assert.equal(!!p.gift,material,pid+': gift presence');if(!material)continue;
  let total=0;for(const e of api.wbDeliveryItems(st,pid)){const v=val(e.item);assert(v!=null,pid+': unvalued delivery item '+e.item);total+=v*e.count;}
  const share=total/p.goal;assert(share>=0.25&&share<=0.40,pid+' share '+share.toFixed(3));
  const keys=new Set();let gift=0;for(const r of p.gift.rewards){assert(!keys.has(r.key),pid+': duplicate gift key');keys.add(r.key);assert(r.count>=1&&r.count<=64);gift+=(val(r.item)||0)*r.count;}
  assert(gift<=2*C.giftMinPoints,pid+': gift worth '+gift+' EP is more than twice the qualifying help');
  st.flags.profile='solo';assert(api.wbDeliveryItems(st,pid).every(e=>e.count>=1));st.flags.profile='standard';
 }
});
test('personal gifts: 24 points to the project, once ever; a non-helper present at the time gets none; a late joiner catches up by helping anything',()=>{
 const st=api.wbNewState();
 st.ent.EARLY={};api.wbSeen(st,'EARLY');st.ent.HELPER={};api.wbSeen(st,'HELPER');st.ent.SMALL={};api.wbSeen(st,'SMALL');
 api.wbAddPoints(st,'SMALL','last_hearth',23);api.wbAddPoints(st,'HELPER','last_hearth',577);
 assert.equal(api.wbGiftEligible(st,'HELPER','last_hearth'),true);assert.equal(api.wbGiftEligible(st,'SMALL','last_hearth'),false);assert.equal(api.wbGiftEligible(st,'EARLY','last_hearth'),false);
 assert.equal(api.wbReconcile(api.C,st,'HELPER',0)>=2,true);const keys=Object.keys(st.ent.HELPER).filter(k=>k.startsWith('gift:last_hearth:'));assert.equal(keys.length,2);
 assert.equal(api.wbGrantGifts(st,'HELPER'),0,'never twice');
 st.ent.LATE={};api.wbSeen(st,'LATE');assert.equal(api.wbGiftEligible(st,'LATE','last_hearth'),false,'arriving is not enough');
 api.wbAddPoints(st,'LATE','winter_market',24);assert.equal(api.wbGiftEligible(st,'LATE','last_hearth'),true);
 api.wbAddPoints(st,'EARLY','winter_market',24);assert.equal(api.wbGiftEligible(st,'EARLY','last_hearth'),false,'present but did not help');
 const legacy=api.wbNewState();legacy.contrib.OLD={last_hearth:1};legacy.ops=50;assert.equal(api.wbSeen(legacy,'OLD'),0,'existing settlers are never late joiners');
});
test('gift rewards keep their name through delivery and wait in a full inventory',()=>{
 const s=world(),p=player(s);const st=api.wbNewState();st.ent[p.uuid]={};api.wbSeen(st,p.uuid);api.wbAddPoints(st,p.uuid,'last_hearth',600);api.wbSave(s,st);
 for(let i=0;i<36;i++)p.slots[i]=stack('minecraft:dirt',64);
 api.wbDeliver(s,p,api.wbLoad(s));let L=api.wbLoad(s);assert.equal(L.ent[p.uuid]['gift:last_hearth:keepsake'].s,'pending');
 for(let i=0;i<4;i++)p.slots[i]=stack();api.wbDeliver(s,p,api.wbLoad(s));L=api.wbLoad(s);
 assert.equal(L.ent[p.uuid]['gift:last_hearth:keepsake'].s,'delivered');assert.match(L.ent[p.uuid]['gift:last_hearth:keepsake'].reward.nbt,/Ember of the Last Hearth/);
});
console.log(`PASS: ${results.length} progression scenarios plus 57 embedded ledger assertions. Integrated-client and multiplayer API acceptance remain separate.`);
