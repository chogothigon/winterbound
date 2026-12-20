// Exercises the actual KubeJS ledger and event handlers with a small inventory/world adapter.
// This verifies deterministic logic and failure paths, not Forge or multiplayer correctness.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const handlers={};
// Chat components: any colour or style call keeps the text; append concatenates (beta.2 messages are multi-part).
const text=s=>{const o={s:String(s),toString(){return o.s;}};const p=new Proxy(o,{get:(t,k)=>typeof k==='symbol'?undefined:k==='append'?(x=>{o.s+=(x&&x.s!==undefined?x.s:String(x));return p;}):k in t?t[k]:()=>p});return p;};
const Text=new Proxy({},{get:()=>x=>text(x)});
class FakePlayer {}
const memory=()=>{const values=new Map();return {getString:k=>String(values.get(k)||''),putString:(k,v)=>values.set(k,String(v)),getBoolean:k=>values.get(k)===true,putBoolean:(k,v)=>values.set(k,v),getInt:k=>Number(values.get(k)||0),putInt:(k,v)=>values.set(k,Number(v))};};
const stack=(id='minecraft:air',count=0,tags=[])=>({id,count,maxStackSize:id==='test:single'?1:64,isEmpty(){return this.count===0;},shrink(n){this.count-=n;},copy(){return stack(this.id,this.count,tags);},hasTag:t=>tags.includes(t)});
const context=vm.createContext({global:{},Java:{loadClass:n=>{if(n.endsWith('FakePlayer'))return FakePlayer;throw Error(n);}},
 ServerEvents:{tags(){},recipes(){},commandRegistry(){}},BlockEvents:{rightClicked(){}},PlayerEvents:{loggedIn:f=>handlers.login=f},
 FTBQuestsEvents:{customTask(){},completed:f=>handlers.completed=f},Item:{exists:()=>true,of:(id,n=1)=>stack(id,n)},
 Text,console:{info(){},error(){}}});
for(const file of ['25_campaign_definitions.js','26_contribution_values.js','30_progression_ledger.js'])vm.runInContext(fs.readFileSync('kubejs/server_scripts/'+file,'utf8'),context,{filename:file});
const api=vm.runInContext('({wbFragmentList,wbGrantFragmentCommand,wbSetProfile,wbIsOpen,wbGoalOf:(st,pid)=>wbGoal(wbC(),st,pid),wbNewState,wbMigrate,wbSelfTest,wbSave,wbLoad,wbOfferPlan,wbContribute,wbDeliver,wbFulfillContract,wbContract,wbReconcile,wbPlayerEligibility,wbAccomplish,wbGiftEligible:(st,u,p)=>wbGiftEligible(wbC(),st,u,p),wbGrantGifts:(st,u)=>wbGrantGifts(wbC(),st,u),wbDeliveryItems:(st,p)=>wbDeliveryItems(wbC(),st,p),wbDeliveryState:(st,p)=>wbDeliveryState(wbC(),st,p),wbCollectRefusal:(st,u,p,h)=>wbCollectRefusal(wbC(),st,u,p,h),wbBeginCollect:(st,p,u,t)=>wbBeginCollect(wbC(),st,p,u,t),wbFinishCollect,wbResolveCollect,wbSnapDelivery:(st,p)=>wbSnapDelivery(wbC(),st,p),wbDeliveryRemaining:(st,p)=>wbDeliveryRemaining(wbC(),st,p),wbComplete:(st,p)=>wbComplete(wbC(),st,p),wbSeen,wbSameStacks,wbAddPoints:(st,u,p,n)=>wbAddPoints(wbC(),st,u,p,n,0,{k:"test"}),C:wbC()})',context);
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
const unlocked=()=>{const s=api.wbNewState();s.projects.last_hearth={total:4000,reached:{last_hearth_lit:1}};return s;};
// Fill the Observatory through several routes over several game days (each route is share-limited).
const fillObservatory=(s,p)=>{
 const kinds=[['winterbound:star_lens','winterbound:contrib/instruments',64],['minecraft:book','winterbound:contrib/library',64],['minecraft:echo_shard','winterbound:contrib/discoveries',13],['ars_nouveau:source_gem','winterbound:contrib/arcane',50],['minecraft:bricks','winterbound:contrib/masonry',37],['minecraft:glass','winterbound:contrib/glass',120]];
 for(let d=0;d<12&&!api.wbLoad(s).projects.northern_observatory?.reached?.northern_observatory_built;d++){s.day+=1;for(const [id,tag,n] of kinds){p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;api.wbContribute(s,p,'northern_observatory');}}
};
test('ambiguous goods require project selection without consumption',()=>{
 const s=world(),p=player(s);p.slots[0]=stack('minecraft:cookie',32,['winterbound:contrib/festive','winterbound:contrib/bakery']);api.wbSave(s,unlocked());
 assert.equal(api.wbContribute(s,p),false);assert.equal(p.slots[0].count,32);assert(p.messages.some(m=>m.includes('Choose the intended project')));
});
test('a route whose share is full does not hide the only other eligible project',()=>{
 const s=world(),p=player(s),ledger=unlocked();ledger.projects.winter_market={total:3000,reached:{},routes:{festive:3000}};
 const actual=api.wbOfferPlan(context.global.WB_CAMPAIGN,ledger,p.uuid,t=>['winterbound:contrib/festive','winterbound:contrib/bakery'].includes(t),16,0,null);
 assert.equal(actual.target.pid,'great_bakery');
 p.slots[0]=stack('minecraft:cookie',16,['winterbound:contrib/festive','winterbound:contrib/bakery']);api.wbSave(s,ledger);assert(api.wbContribute(s,p));assert.equal(api.wbLoad(s).projects.great_bakery.total,16);assert(p.messages.some(m=>m.includes('has all it can use')));
});
test('explicit selection of a full route never redirects or takes goods',()=>{
 const s=world(),p=player(s),ledger=unlocked();ledger.projects.winter_market={total:3000,reached:{},routes:{festive:3000}};api.wbSave(s,ledger);p.slots[0]=stack('minecraft:cookie',16,['winterbound:contrib/festive','winterbound:contrib/bakery']);
 assert.equal(api.wbContribute(s,p,'winter_market'),false);assert.equal(p.slots[0].count,16);assert(!api.wbLoad(s).projects.great_bakery);
});
test('no daily allowance: one player may give many stacks the same game day, and no text mentions an allowance',()=>{
 const s=world(),p=player(s);api.wbSave(s,api.wbNewState());
 for(let i=0;i<8;i++){p.slots[0]=stack('minecraft:stone_bricks',64,['winterbound:contrib/building']);s.tickCount+=20;assert(api.wbContribute(s,p,'last_hearth'));assert.equal(p.slots[0].count,0);}
 assert.equal(api.wbLoad(s).projects.last_hearth.total,1024);
 assert(!p.messages.some(m=>/allowance|daily|cap reached/i.test(m)));
 const src=fs.readFileSync('kubejs/server_scripts/32_commission.js','utf8');assert(!/allowance today|daily route cap|capLeft/.test(src));
 assert(Object.values(context.global.WB_CAMPAIGN.projects).every(d=>Object.values(d.routes||{}).every(r=>r.capPerDay===undefined)));
});
test('bulk offers take only identical stacks from the main inventory, never armour, the off hand or variants',()=>{
 const s=world(),p=player(s);api.wbSave(s,api.wbNewState());
 const brick=()=>stack('minecraft:stone_bricks',64,['winterbound:contrib/building']);
 p.slots[0]=brick();p.slots[5]=brick();p.slots[20]=brick();p.slots[7]=Object.assign(brick(),{nbt:'{display:{Name:"x"}}'});
 p.inventory.getItem=i=>i<36?p.slots[i]:(i===40?brick():stack());
 const same=api.wbSameStacks(p);assert.deepEqual(Array.from(same,e=>e.i),[0,5,20]);
 s.tickCount+=20;assert(api.wbContribute(s,p,'last_hearth',true));assert.equal(api.wbLoad(s).projects.last_hearth.total,384);
 assert.equal(p.slots[0].count+p.slots[5].count+p.slots[20].count,0);assert.equal(p.slots[7].count,64,'the named variant stays');
 // Only what the route share still needs is taken, from the held stack first.
 const st=api.wbLoad(s);st.projects.last_hearth.routes.building=1990;st.projects.last_hearth.total=1990;api.wbSave(s,st);
 p.slots[0]=brick();p.slots[5]=brick();s.tickCount+=20;assert(api.wbContribute(s,p,'last_hearth',true));assert.equal(p.slots[0].count,59);assert.equal(p.slots[5].count,64);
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
 const s=world(),p=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();st.projects.winter_market={total:6000,reached:{winter_market_raised:1}};api.wbSave(s,st);
 const give=(id,n,tag)=>{p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;return api.wbContribute(s,p,'northern_railway');};
 assert.equal(give('create:track',10,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,10);
 const st2=api.wbLoad(s);st2.projects.great_bakery={total:6500,reached:{great_bakery_open:1}};api.wbSave(s,st2);
 assert(give('create:track',64,'winterbound:contrib/railway_parts'));assert.equal(api.wbLoad(s).projects.northern_railway.total,192);
 // No daily allowance: stations go in at once until the rails share (45% of 12,000 = 5,400) is full.
 for(let i=0;i<4;i++){assert(give('create:track_station',64,'winterbound:contrib/railway_parts'));assert.equal(p.slots[0].count,0);}
 assert(give('create:track_station',64,'winterbound:contrib/railway_parts'));assert.equal(p.slots[0].count,60);
 let r=api.wbLoad(s).projects.northern_railway;assert.equal(r.routes.rails,5392);assert(r.reached.northern_railway_surveyed);
 assert(give('create:track',8,'winterbound:contrib/railway_parts'));assert.equal(p.slots[0].count,6);assert.equal(api.wbLoad(s).projects.northern_railway.routes.rails,5398);
 assert.equal(give('create:track',8,'winterbound:contrib/railway_parts'),false);assert.equal(p.slots[0].count,8);assert(p.messages.some(m=>m.includes('has all it can use')));
 // Plain bread is no longer accepted as crew food.
 p.slots[0]=stack('minecraft:bread',16,['winterbound:contrib/bakery']);s.tickCount+=40;assert.equal(api.wbContribute(s,p,'northern_railway'),false);assert.equal(p.slots[0].count,16);
 assert(give('winterbound:railway_ration',64,'winterbound:contrib/crew_food'));assert(give('minecraft:lantern',64,'winterbound:contrib/lighting'));
 assert(give('ars_nouveau:source_gem',40,'winterbound:contrib/arcane'));assert(give('lightmanscurrency:coin_copper',40,'winterbound:contrib/coins'));assert.equal(p.slots[0].count,0);
 assert.equal(api.wbLoad(s).projects.northern_railway.total,5398+256+256+240+40);
 for(let d=5;d<=7;d++){s.day=d;give('minecraft:stone_bricks',600,'winterbound:contrib/building');give('winterbound:railway_ration',250,'winterbound:contrib/crew_food');give('minecraft:lantern',250,'winterbound:contrib/lighting');give('ars_nouveau:source_gem',130,'winterbound:contrib/arcane');}
 r=api.wbLoad(s).projects.northern_railway;assert.equal(r.total,12000);assert(r.reached.northern_railway_connected);
 assert(r.routes.crews<=3000&&r.routes.lights<=3000&&r.routes.wards<=2400&&r.routes.stations<=3600);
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
 st.projects.winter_market={total:6000,reached:{winter_market_raised:1}};st.projects.great_bakery={total:6500,reached:{great_bakery_open:1}};api.wbSave(s,st);
 const give=(pid,id,n,tag)=>{p.slots[0]=stack(id,n,[tag]);s.tickCount+=40;return api.wbContribute(s,p,pid);};
 assert.equal(give('northern_observatory','minecraft:glass',10,'winterbound:contrib/glass'),false);assert.equal(p.slots[0].count,10);
 const st2=api.wbLoad(s);st2.projects.northern_railway={total:12000,reached:{northern_railway_surveyed:1,northern_railway_connected:2}};api.wbSave(s,st2);
 assert.equal(give('winter_guard','minecraft:shield',5,'winterbound:contrib/arms'),false);
 assert(give('northern_observatory','winterbound:star_lens',20,'winterbound:contrib/instruments'));assert.equal(api.wbLoad(s).projects.northern_observatory.total,240);assert.equal(p.slots[0].count,0);
 fillObservatory(s,p);
 let o=api.wbLoad(s).projects.northern_observatory;assert(o.reached.northern_observatory_lens_ground!==undefined);assert.equal(o.total,12000);assert(o.reached.northern_observatory_built!==undefined);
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
 const s=world(),C=context.global.WB_CAMPAIGN;const L=unlocked();L.projects.winter_market={total:3300,reached:{},routes:{}};api.wbSave(s,L);
 assert.equal(api.wbGoalOf(L,'winter_market'),6000);
 const small=api.wbLoad(s);assert.equal(api.wbSetProfile(C,small,'small',0),'changed');assert.equal(api.wbGoalOf(small,'winter_market'),3300);assert(small.projects.winter_market.reached.winter_market_raised!==undefined);
 assert.equal(api.wbSetProfile(C,small,'large',1),'changed');assert.equal(api.wbGoalOf(small,'winter_market'),8700);assert.equal(api.wbIsOpen(C,small,'winter_market'),false);assert.equal(small.projects.winter_market.total,3300);
 assert.equal(api.wbGoalOf(small,'star_fragments'),14);assert.equal(api.wbGoalOf(small,'longest_night'),1);
});
test('fragment quests credit the first eligible finder once; creative completions never count',()=>{
 const s=world(),a=player(s),b=player(s),C=context.global.WB_CAMPAIGN;const st=unlocked();
 st.projects.northern_observatory={total:12000,reached:{northern_observatory_built:1}};api.wbSave(s,st);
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
 L.projects.winter_market={total:6000,reached:{winter_market_raised:1}};L.projects.great_bakery={total:6500,reached:{great_bakery_open:1}};L.projects.northern_railway={total:12000,reached:{northern_railway_connected:1}};api.wbSave(s,L);
 fillObservatory(s,player(s));
 L=api.wbLoad(s);assert.equal(L.projects.star_fragments.total,3);assert.equal(L.fragments.frag_bs_two_skies.s,'applied');assert.equal(L.fragments.frag_ow_deep_dark.s,'applied');
 assert(L.ent[a.uuid]['fragment:frag_bs_two_skies']);
});
// ---- 0.10: construction deliveries and personal gifts -------------------------------------------------------------
const V0=context.global.WB_VALUES;
const valOf=id=>{if(V0.items[id]!=null)return V0.items[id];if(/_log$/.test(id))return 4;if(/_wool$/.test(id))return 2;return null;};
test('RC3 goals: Standard values from the owner brief; profiles keep their scale and round to 50',()=>{
 const st=api.wbNewState();const want={last_hearth:4000,winter_market:6000,great_bakery:6500,northern_railway:12000,northern_observatory:12000,winter_guard:14000,santas_workshop:18000,christmas_festival:18000};
 for(const [pid,g] of Object.entries(want)){assert.equal(api.wbGoalOf(st,pid),g,pid);const ms=api.C.projects[pid].milestones;assert.equal(ms[ms.length-1].at,g,pid+' final milestone');}
 for(const prof of ['solo','small','large']){st.flags.profile=prof;for(const pid of Object.keys(want)){const g=api.wbGoalOf(st,pid);assert(g%50===0&&g>0,pid+' '+prof+' '+g);
  // Every route can take at least the most expensive single item (60 EP) at every profile.
  for(const r of Object.values(api.C.projects[pid].routes))assert(Math.floor(r.maxShare*g)>=60,pid+' '+prof+' share too small for one expensive item');}}
 st.flags.profile='standard';
});
test('Last Hearth delivery: the owner brief counts, 50-65% of the goal, snapshotted when the project finishes',()=>{
 const st=api.wbNewState(),C=api.C;
 const std=api.wbDeliveryItems(st,'last_hearth');assert.deepEqual(Array.from(std,e=>[e.item,e.count]),[['minecraft:spruce_log',256],['minecraft:stone_bricks',512],['minecraft:lantern',32],['minecraft:campfire',8],['minecraft:glass_pane',128]]);
 const share=std.reduce((t,e)=>t+e.count*valOf(e.item),0)/C.projects.last_hearth.goal;assert(share>=0.5&&share<=0.65,'share '+share);
 st.flags.profile='solo';const solo=api.wbDeliveryItems(st,'last_hearth');assert(solo.every((e,i)=>e.count>=1&&e.count<=std[i].count));st.flags.profile='standard';
 assert.equal(api.wbDeliveryState(st,'last_hearth'),'waiting');assert.equal(api.wbCollectRefusal(st,'A','last_hearth',true),'waiting');
 api.wbAddPoints(st,'A','last_hearth',4000);assert.equal(api.wbDeliveryState(st,'last_hearth'),'ready');assert.deepEqual(Array.from(st.shared.last_hearth.left),[256,512,32,8,128]);
 assert.equal(api.wbCollectRefusal(st,'B','last_hearth',false),'helpers');assert.equal(api.wbCollectRefusal(st,'B','last_hearth',true),null);assert.equal(api.wbCollectRefusal(st,'A','last_hearth',false),null);
 assert(api.wbBeginCollect(st,'last_hearth','A',[256,512,32,8,128]));assert.equal(api.wbFinishCollect(st,'last_hearth','A',[256,512,32,8,128]),'collected');
 assert.equal(api.wbCollectRefusal(st,'A','last_hearth',true),'collected');assert.equal(api.wbBeginCollect(st,'last_hearth','A',[1,0,0,0,0]),false,'never twice');assert.equal(api.wbDeliveryState(st,'winter_market'),'waiting');
});
test('large deliveries are collected over several trips with no duplication and nothing lost',()=>{
 const st=api.wbNewState();api.wbAddPoints(st,'A','winter_guard',14000);const rec=st.shared.winter_guard;const total=rec.items.map(e=>e[1]);
 let trips=0,got=rec.items.map(()=>0);
 while(api.wbDeliveryState(st,'winter_guard')!=='collected'){
  // One trip: 27 slots of 64 (single-chest sized), in snapshot order.
  let slots=27;const take=rec.left.map(n=>{const t=Math.min(n,slots*64);slots-=Math.ceil(t/64);return t;});
  assert(api.wbBeginCollect(st,'winter_guard','A',take));assert.equal(api.wbBeginCollect(st,'winter_guard','A',take),false,'no second trip while one is open');
  take.forEach((n,i)=>got[i]+=n);api.wbFinishCollect(st,'winter_guard','A',take);trips++;
  if(api.wbDeliveryState(st,'winter_guard')!=='collected')assert.equal(api.wbDeliveryState(st,'winter_guard'),'partial');
  assert(trips<20);
 }
 assert(trips>1,'a 14,000 EP delivery needs more than one chest');assert.deepEqual(Array.from(got),Array.from(total));
 assert.equal(api.wbBeginCollect(st,'winter_guard','A',total.map(()=>0)),false);
});
test('a full or refusing chest keeps the rest owed; a trip larger than what is left is refused',()=>{
 const st=api.wbNewState();api.wbAddPoints(st,'A','great_bakery',6500);const rec=st.shared.great_bakery;const left0=rec.left.slice();
 const over=left0.slice();over[0]+=1;assert.equal(api.wbBeginCollect(st,'great_bakery','A',over),false);
 assert.equal(api.wbBeginCollect(st,'great_bakery','A',left0.map(()=>0)),false,'an empty trip is refused');
 assert(api.wbBeginCollect(st,'great_bakery','A',left0));const moved=left0.map((n,i)=>i===0?n-10:n);
 assert.equal(api.wbFinishCollect(st,'great_bakery','A',moved.map((n,i)=>i===1?n+999:n)),'partial','more than journalled is never credited');
 assert.equal(rec.left[0],10);assert.equal(rec.left.slice(1).reduce((a,b)=>a+b,0),0);assert.equal(api.wbDeliveryState(st,'great_bakery'),'partial');
 assert.deepEqual(Array.from(api.wbDeliveryRemaining(st,'great_bakery').filter(e=>e.count>0),e=>[e.item,e.count,e.total]),[['minecraft:bricks',10,128]]);
});
test('an interrupted trip is never reissued automatically; the host confirms or reissues that trip once',()=>{
 const st=api.wbNewState();api.wbAddPoints(st,'A','winter_market',6000);assert.equal(api.wbDeliveryState(st,'winter_market'),'ready');
 const take=st.shared.winter_market.left.map((n,i)=>i===0?64:0);
 assert(api.wbBeginCollect(st,'winter_market','A',take));assert.equal(api.wbDeliveryState(st,'winter_market'),'interrupted');
 assert.equal(api.wbCollectRefusal(st,'A','winter_market',true),'interrupted','not even the host collects again without review');
 assert.equal(api.wbResolveCollect(st,'winter_market','HOST','reissue'),true);assert.equal(api.wbDeliveryState(st,'winter_market'),'ready');assert.equal(st.shared.winter_market.left[0],256);
 assert.equal(api.wbResolveCollect(st,'winter_market','HOST','reissue'),false,'nothing left to review');
 assert(api.wbBeginCollect(st,'winter_market','A',take));api.wbResolveCollect(st,'winter_market','HOST','confirm');
 assert.equal(api.wbDeliveryState(st,'winter_market'),'partial');assert.equal(st.shared.winter_market.left[0],192);
});
test('0.10 delivery records and projects finished under the old goals keep their meaning',()=>{
 const st=api.wbNewState();
 st.projects.last_hearth={total:600,reached:{last_hearth_lit:3},routes:{}};st.projects.winter_market={total:1600,reached:{winter_market_raised:5},routes:{}};st.projects.great_bakery={total:1800,reached:{great_bakery_open:6},routes:{}};
 st.shared.last_hearth={s:'collected',u:'A',op:4};st.shared.winter_market={s:'collecting',u:'A',op:7,n:7};
 st.ent.A={last_hearth_lit:{s:'delivered',reward:{item:'minecraft:lantern',count:4},source:'milestone'}};
 assert(api.wbComplete(st,'last_hearth')&&api.wbComplete(st,'great_bakery'),'finished projects stay finished under the new goals');
 assert.equal(api.wbIsOpen(api.C,st,'last_hearth'),false);
 api.wbReconcile(api.C,st,'A',0);
 assert.equal(st.ent.A.last_hearth_lit.s,'delivered','a claimed reward is not reopened');assert.equal(st.projects.last_hearth.total,600,'contributions kept');
 assert.equal(api.wbDeliveryState(st,'last_hearth'),'collected');assert.equal(st.shared.last_hearth.items,undefined,'a collected 0.10 delivery is not issued again');
 assert.equal(api.wbDeliveryState(st,'winter_market'),'interrupted');assert.equal(api.wbResolveCollect(st,'winter_market','HOST','confirm'),true);assert.equal(api.wbDeliveryState(st,'winter_market'),'collected');
 assert.equal(api.wbDeliveryState(st,'great_bakery'),'ready');assert(st.shared.great_bakery.items,'an uncollected finished project gets the new shipment');
 const m2=api.wbNewState();m2.projects.winter_market={total:1600,reached:{winter_market_raised:5},routes:{}};m2.shared.winter_market={s:'collecting',u:'A',op:7,n:7};
 assert.equal(api.wbResolveCollect(m2,'winter_market','HOST','reissue'),true);api.wbReconcile(api.C,m2,'A',0);assert.equal(api.wbDeliveryState(m2,'winter_market'),'ready');
});
test('a profile change never alters a snapshotted delivery; before completion the preview follows the profile',()=>{
 const st=api.wbNewState(),C=api.C;assert.equal(api.wbDeliveryRemaining(st,'last_hearth')[0].count,256);
 st.flags.profile='large';assert.equal(api.wbDeliveryRemaining(st,'last_hearth')[0].count,371);st.flags.profile='standard';
 api.wbAddPoints(st,'A','last_hearth',4000);assert.equal(api.wbSetProfile(C,st,'large',1),'changed');
 assert.equal(api.wbDeliveryRemaining(st,'last_hearth')[0].count,256);assert.equal(st.shared.last_hearth.profile,'standard');
 // Lowering the profile finishes a project, which snapshots at the new profile.
 st.projects.winter_market={total:1500,reached:{},routes:{}};assert.equal(api.wbSetProfile(C,st,'solo',2),'changed');assert(api.wbComplete(st,'winter_market'));
 assert.equal(st.shared.winter_market.profile,'solo');assert.equal(st.shared.winter_market.items[0][1],64);
});
test('every material project has one delivery worth 50-65% of its goal, every item valued, and a small personal gift',()=>{
 const C=api.C,st=api.wbNewState();
 for(const [pid,p] of Object.entries(C.projects)){
  const material=p.kind!=='event'&&p.kind!=='fragments';
  assert.equal(!!p.delivery,material,pid+': delivery presence');assert.equal(!!p.gift,material,pid+': gift presence');if(!material)continue;
  let total=0;for(const e of api.wbDeliveryItems(st,pid)){const v=valOf(e.item);assert(v!=null,pid+': unvalued delivery item '+e.item);total+=v*e.count;}
  const share=total/p.goal;assert(share>=0.50&&share<=0.65,pid+' share '+share.toFixed(3));
  assert(!/old hall|old depot/i.test(p.delivery.story),pid+': delivery story claims stores that do not exist');
  const keys=new Set();let gift=0;for(const r of p.gift.rewards){assert(!keys.has(r.key),pid+': duplicate gift key');keys.add(r.key);assert(r.count>=1&&r.count<=64);gift+=(valOf(r.item)||0)*r.count;}
  assert(gift<=2*C.giftMinPoints,pid+': gift worth '+gift+' EP is more than twice the qualifying help');
  st.flags.profile='solo';assert(api.wbDeliveryItems(st,pid).every(e=>e.count>=1));st.flags.profile='standard';
 }
});
test('personal gifts: 24 points to the project, once ever; a non-helper present at the time gets none; a late joiner catches up by helping anything',()=>{
 const st=api.wbNewState();
 st.ent.EARLY={};api.wbSeen(st,'EARLY');st.ent.HELPER={};api.wbSeen(st,'HELPER');st.ent.SMALL={};api.wbSeen(st,'SMALL');
 api.wbAddPoints(st,'SMALL','last_hearth',23);api.wbAddPoints(st,'HELPER','last_hearth',3977);
 assert.equal(api.wbGiftEligible(st,'HELPER','last_hearth'),true);assert.equal(api.wbGiftEligible(st,'SMALL','last_hearth'),false);assert.equal(api.wbGiftEligible(st,'EARLY','last_hearth'),false);
 assert.equal(api.wbReconcile(api.C,st,'HELPER',0)>=2,true);const keys=Object.keys(st.ent.HELPER).filter(k=>k.startsWith('gift:last_hearth:'));assert.equal(keys.length,2);
 assert.equal(api.wbGrantGifts(st,'HELPER'),0,'never twice');
 st.ent.LATE={};api.wbSeen(st,'LATE');assert.equal(api.wbGiftEligible(st,'LATE','last_hearth'),false,'arriving is not enough');
 api.wbAddPoints(st,'LATE','winter_market',24);assert.equal(api.wbGiftEligible(st,'LATE','last_hearth'),true);
 api.wbAddPoints(st,'EARLY','winter_market',24);assert.equal(api.wbGiftEligible(st,'EARLY','last_hearth'),false,'present but did not help');
 const legacy=api.wbNewState();legacy.contrib.OLD={last_hearth:1};legacy.ops=50;assert.equal(api.wbSeen(legacy,'OLD'),0,'existing settlers are never late joiners');
});
test('gift rewards keep their name through delivery and wait in a full inventory',()=>{
 const s=world(),p=player(s);const st=api.wbNewState();st.ent[p.uuid]={};api.wbSeen(st,p.uuid);api.wbAddPoints(st,p.uuid,'last_hearth',4000);api.wbSave(s,st);
 for(let i=0;i<36;i++)p.slots[i]=stack('minecraft:dirt',64);
 api.wbDeliver(s,p,api.wbLoad(s));let L=api.wbLoad(s);assert.equal(L.ent[p.uuid]['gift:last_hearth:keepsake'].s,'pending');
 for(let i=0;i<4;i++)p.slots[i]=stack();api.wbDeliver(s,p,api.wbLoad(s));L=api.wbLoad(s);
 assert.equal(L.ent[p.uuid]['gift:last_hearth:keepsake'].s,'delivered');assert.match(L.ent[p.uuid]['gift:last_hearth:keepsake'].reward.nbt,/Ember of the Last Hearth/);
});
// 0.10 Shards of the Fallen Star: the chat list explains every missing deed; operators can record shards.
const source=(server,op)=>({server,player:null,out:[],fails:[],hasPermission:()=>op,sendSuccess(m){this.out.push(String(m));},sendFailure(m){this.fails.push(String(m));}});
test('fragment list explains each missing deed and hides operator help from players',()=>{
 const s=world();api.wbSave(s,api.wbNewState());const src=source(s,false);assert.equal(api.wbFragmentList(src,false),1);
 const C=vm.runInContext('wbC()',context);const n=Object.keys(C.fragmentSources).length;
 assert.equal(src.out.filter(l=>l.includes('[ ]')).length,n);assert.equal(src.out.filter(l=>l.includes('Quest: ')).length,n);
 assert.ok(src.out.some(l=>l.includes('Legendary hunts')));assert.ok(!src.out.some(l=>l.includes('Operators')));
 const op=source(s,true);api.wbFragmentList(op,false);assert.ok(op.out.some(l=>l.includes('fragments grant')));
});
test('operator fragment grant records once, credits the named finder and refuses unknown sources',()=>{
 const s=world(),p=player(s);api.wbSave(s,unlocked());const src=source(s,true);
 assert.equal(api.wbGrantFragmentCommand(src,'nope',p),0);assert.equal(src.fails.length,1);
 assert.equal(api.wbGrantFragmentCommand(src,'tf_quest_ram',p),1);let L=api.wbLoad(s);assert.equal(L.fragments.frag_tf_quest_ram.u,p.uuid);assert.equal(L.fragments.frag_tf_quest_ram.s,'waiting');
 assert.equal(api.wbGrantFragmentCommand(src,'frag_tf_quest_ram',p),0);
 assert.equal(api.wbGrantFragmentCommand(src,'all',null),1);L=api.wbLoad(s);
 const C=vm.runInContext('wbC()',context);assert.equal(Object.keys(L.fragments).length,Object.keys(C.fragmentSources).length);
 assert.equal(L.fragments.frag_community_guard.u,null);
 const missing=source(s,false);api.wbFragmentList(missing,true);assert.equal(missing.out.filter(l=>l.includes('[ ]')).length,0);
});
console.log(`PASS: ${results.length} progression scenarios plus 57 embedded ledger assertions. Integrated-client and multiplayer API acceptance remain separate.`);
