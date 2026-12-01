import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
export function loadQuestInputs(root){
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''));
 const chapterFiles=fs.readdirSync(path.join(root,'questbook/chapters')).filter(f=>f.endsWith('.json')).sort();
 const context=vm.createContext({global:{},ServerEvents:{tags(){}}});
 vm.runInContext(fs.readFileSync(path.join(root,'kubejs/server_scripts/25_campaign_definitions.js'),'utf8'),context,{timeout:1000});
 const registries={customTasks:new Set(['winterbound_first_offering','winterbound_ritual_running','winterbound_ritual_operated','winterbound_gun_practice','winterbound_gift_given','winterbound_rode_train','winterbound_shield_block','winterbound_contract_daily_bread'])};
 for(const candidate of ['questbook/registry-evidence.json','local/winterbound/registry-references.json'])if(fs.existsSync(path.join(root,candidate))){
  const data=read(candidate);for(const [kind,values] of Object.entries(data.registries||{}))registries[kind]=new Set(values);
 }
 if(!registries.item&&fs.existsSync(path.join(root,'local/winterbound/registry-items.json')))registries.item=new Set(read('local/winterbound/registry-items.json').items);
 return {ids:read('questbook/ids.json'),history:read('questbook/id-history.json'),groups:read('questbook/groups.json'),chapters:chapterFiles.map(file=>({file,...read('questbook/chapters/'+file)})),campaign:JSON.parse(JSON.stringify(context.global.WB_CAMPAIGN)),registries};
}
