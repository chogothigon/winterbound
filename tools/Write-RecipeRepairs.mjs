// Original data overrides. No third-party scripts, textures or narratives are copied.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const report=JSON.parse(fs.readFileSync(path.join(root,'docs/inventory/recipe-repairs.json'),'utf8'));
const item=id=>({item:id});
const repairs={
  'mobdropsrecipes_overworld:rotten_flesh':{
    type:'minecraft:crafting_shaped',pattern:['SM'],
    key:{S:item('minecraft:wheat_seeds'),M:item('minecraft:beef')},
    result:item('minecraft:rotten_flesh')
  },
  'festive_delight:spring_rolls_craft':{
    type:'farmersdelight:cooking',cookingtime:200,experience:1.0,
    ingredients:[item('farmersdelight:rice'),item('minecraft:porkchop'),item('farmersdelight:cabbage_leaf'),{tag:'forge:dough/wheat'}],
    result:item('festive_delight:spring_rolls')
  },
  'farmers_delight_christmas_neo:hot_cocoa_with_marshmallow_recipe':{
    type:'minecraft:crafting_shapeless',
    ingredients:[item('farmersdelight:hot_cocoa'),item('farmers_delight_christmas_editon:marshmallow'),item('farmers_delight_christmas_editon:marshmallow')],
    result:item('farmers_delight_christmas_editon:hot_cocoa_with_marshmallows')
  },
  'alexsdelight:barbecue_on_a_stick':{
    type:'minecraft:crafting_shapeless',
    ingredients:[item('farmersdelight:tomato'),item('farmersdelight:onion'),item('alexsdelight:cooked_loose_moose_rib'),item('minecraft:cooked_chicken'),item('minecraft:stick'),item('minecraft:stick')],
    result:{item:'farmersdelight:barbecue_stick',count:2}
  }
};
for(const entry of report.recipes){
  if(!/^[a-z0-9_]+:[a-z0-9_/]+$/.test(entry.recipeId))throw new Error('Unsafe recipe ID');
  const [namespace,recipePath]=entry.recipeId.split(':');
  // Forge's conditional serializer returns no recipe when its alternatives are empty.
  // This disables an already-unusable compatibility entry, not a valid gameplay recipe.
  const data=repairs[entry.recipeId]??{type:'forge:conditional',recipes:[]};
  const output=path.join(root,'kubejs','data',namespace,'recipes',recipePath+'.json');
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,JSON.stringify(data,null,2)+'\n');
}
console.log(`Wrote ${Object.keys(repairs).length} food repairs and ${report.recipes.length-Object.keys(repairs).length} disabled invalid compatibility recipes.`);
