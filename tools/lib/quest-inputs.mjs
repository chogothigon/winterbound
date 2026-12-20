import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
export function loadQuestInputs(root){
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''));
 const chapterFiles=fs.readdirSync(path.join(root,'questbook/chapters')).filter(f=>f.endsWith('.json')).sort();
 const context=vm.createContext({global:{},ServerEvents:{tags(){}}});
 vm.runInContext(fs.readFileSync(path.join(root,'kubejs/server_scripts/25_campaign_definitions.js'),'utf8'),context,{timeout:1000});
 const campaign=context.global.WB_CAMPAIGN;
 // Event-backed custom tasks implemented in kubejs/server_scripts/35_quest_tasks.js. Counted families take a positive
 // integer suffix; boss tags must name a boss in campaign.bosses, contribution tags an implemented project.
 const fixed=new Set(['winterbound_first_offering','winterbound_ritual_running','winterbound_ritual_operated','winterbound_mixer_built','winterbound_boiler_heating','winterbound_armor_lined','winterbound_gun_practice','winterbound_gift_given','winterbound_rode_train','winterbound_shield_block','winterbound_rail_journey','winterbound_fragment_finder','winterbound_advent_door','winterbound_advent_doors_12','winterbound_santa_delivered','winterbound_snowball_hits','winterbound_build_entry','winterbound_basket_small','winterbound_basket_bakery','winterbound_basket_feast','winterbound_festival_attended','winterbound_star_witness','winterbound_story_complete']);
 const customTasks={has(tag){
  if(fixed.has(tag))return true;
  let m;
  if((m=/^winterbound_(sky_survey|gifts|rituals|shield_blocks|gun_kills)_([1-9][0-9]{0,2})$/.exec(tag)))return true;
  if(/^winterbound_night_(site|flawless|all_roles|support_victory|role_(defense|medicine|repair|meals|light)_[1-9][0-9]{0,2}|wave_([1-9]|10)|victory_(any|story|standard|hard|nightmare|legendary))$/.test(tag))return true;
  if((m=/^winterbound_boss_([a-z_]+)$/.exec(tag)))return !!campaign.bosses?.[m[1]];
  if((m=/^winterbound_contributed_([a-z_]+)$/.exec(tag)))return campaign.projects?.[m[1]]?.status==='implemented';
  if((m=/^winterbound_project_gift_([a-z_]+)$/.exec(tag)))return !!campaign.projects?.[m[1]]?.gift;
  if((m=/^winterbound_project_supplies_([a-z_]+)$/.exec(tag)))return !!campaign.projects?.[m[1]]?.delivery;
  if(tag==='winterbound_commission_opened')return true;
  if((m=/^winterbound_shard_([a-z0-9_]+)$/.exec(tag)))return !!campaign.fragmentSources?.['frag_'+m[1]];
  if((m=/^winterbound_contract_([a-z_]+)$/.exec(tag)))return !!campaign.contracts?.[m[1]];
  return false;
 }};
 const registries={customTasks};
 for(const candidate of ['questbook/registry-evidence.json','local/winterbound/registry-references.json'])if(fs.existsSync(path.join(root,candidate))){
  const data=read(candidate);for(const [kind,values] of Object.entries(data.registries||{}))registries[kind]=new Set(values);
 }
 // Optional static JAR scan (tools/Scan-StaticRegistry.mjs): unions with the published evidence so authoring can be
 // checked between client dumps. Flagged in the result; a client dump is still required before release.
 const staticScan='local/winterbound/registry-static.json';
 if(process.env.WB_NO_STATIC!=='1'&&fs.existsSync(path.join(root,staticScan))){
  const data=read(staticScan);registries.staticScan=true;
  for(const [kind,values] of Object.entries(data.registries||{})){const s=registries[kind]instanceof Set?registries[kind]:new Set();for(const v of values)s.add(v);registries[kind]=s;}
 }
 if(!registries.item&&fs.existsSync(path.join(root,'local/winterbound/registry-items.json')))registries.item=new Set(read('local/winterbound/registry-items.json').items);
 return {ids:read('questbook/ids.json'),history:read('questbook/id-history.json'),groups:read('questbook/groups.json'),chapters:chapterFiles.map(file=>({file,...read('questbook/chapters/'+file)})),campaign:JSON.parse(JSON.stringify(campaign)),registries};
}
