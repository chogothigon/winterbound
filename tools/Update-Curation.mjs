// Initial design review of every inherited JAR. Does not install or remove anything.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''));
const original = read('mods.observed.json');
const publisher = read('docs/inventory/publisher-evidence.json');
const versions = publisher.versions;
const projects = new Map(publisher.projects.map(p=>[p.id,p]));
const rules = new Map();
function group(ids, decision, category, reason) {
  for (const id of ids.split(/\s+/).filter(Boolean)) {
    if (rules.has(id)) throw new Error(`Duplicate curation rule: ${id}`);
    rules.set(id,{decision,category,reason});
  }
}
group('addonslib architectury athena azurelib bagus_lib balm blockui bookshelf cerbons_api citadel cloth_config collective corgilib coroutil creativecore cupboard curios epherolib framework geckolib glitchcore iceberg jamlib kiwi knightlib konkrete kotlinforforge libipn lionfishapi manyideas_core melody monolib moogs_structures moonlight necronomicon octolib placebo platform puzzleslib resourcefullib searchables sophisticatedcore sodiumoptionsapi structure_gel supermartijn642configlib supermartijn642corelib terrablender yungsapi ftblibrary ftbteams itemfilters ohthetreesyoullgrow',
  'DEPENDENCY','libraries','Retain support API for selected content; recorded incoming dependencies and nested metadata must be resolved for each build target. Do not remove a library merely because it has no visible gameplay.');
group('adorable_eggs christmas_culinary_decorations christmasfestivity christmasmusicdiscs farmers_delight_christmas_editon festive_delight frosted_friends maidensmerrymaking manyideas_christmas moa_decor_holidays snowballsfreezemobs snowmancy snowpig snowy_tents snowyspirit snuffles strongersnowballs',
  'KEEP','Christmas','Direct festive crafting, food, decorations, winter wildlife or snow activities; retain casual breadth and repair integration defects rather than discarding the pillar.');
group('chipped connectedglass diagonalfences diagonalwalls diagonalwindows handcrafted immersive_melodies more_beautiful_torches new_slab_variants refurbished_furniture sit skinnedlanterns supplementaries suppsquared xercapaint visualworkbench',
  'KEEP','building-and-creativity','Supports building, furniture, decorative variety, music or painting; independent noncombat play is a core role.');
group('mcwbridges mcwdoors mcwfurnitures mcwholidays mcwlights mcwfences mcwpaths mcwstairs mcwwindows mcwpaintings mcwroofs mcwtrpdoors mcwbyg',
  'KEEP','architecture','Macaw architecture/holiday breadth and biome wood integration support village and personal-base building.');
group('alexsdelight aquaculture croptopia farmers_croptopia farmersdelight oceansdelight rightclickharvest stackable_stew_and_soup universalbonemeal',
  'KEEP','food-and-farming','Retain cooking/farming/fishing breadth; normalize ingredients and fix broken optional integrations before balancing recipes and contracts.');
group('alexsmobs companions crittersandcompanions ecologics goblintraders kobolds longer_following_time naturalist simple_villager_follow tumbleweed',
  'KEEP','wildlife-and-companions','Wildlife, companionship and approachable exploration add casual depth; test spawn/pathfinding costs without removing the whole playstyle.');
group('create createaddition createdeco interiors',
  'KEEP','engineering','Keep the existing Create 6.0.8-centered mechanical and decorative foundation while auditing exact addon behavior and future factory integration.');
group('create_confectionery','TEST','engineering-and-baking','Retain provisionally for baking/automation; logs expose nonexistent chocolate-wall recipes and binary/recipe integration needs targeted repair and testing.');
group('sophisticatedbackpacks sophisticatedstorage ironchest',
  'KEEP','storage','Accessible physical storage before proposed AE2 convenience; later balance capacities/recipes without deleting established storage blocks.');
group('artifacts cataclysm hunters_return illagerinvasion mowziesmobs mutantmonsters takesapillage theorcs tinyskeletons zombie_variants',
  'KEEP','combat-and-encounters','Optional encounter and collection depth; tier loot and test melee/firearm/magic alternatives rather than requiring combat specialization.');
group('jeg','REMOVE','firearms','Replaced by TaCZ as the single firearm ecosystem (ADR-018, alpha.5). Avoids two competing gun systems, unavoidable gunner raids and durability/jamming upkeep for relaxed settlements.');
group('epicpowerbracelets exclusive_weapons more_bows_and_arrows more_useful_copper super_ore_block trimeffects',
  'TEST','equipment-balance','Extra equipment/progression can overlap the intended coherent arsenal; inspect recipes and power before keeping or replacing. Preserve alternatives to guns.');
group('tfms_best_of_all_worlds','REMOVE','mixed-equipment-and-magic',"Remove disconnected lightsaber/wand/equipment bundle and Vader/oil structures; replace with the planned coherent combat/magic systems later. Disposable inherited progression is not a constraint.");
group('default_skill_trees puffish_attributes','TEST','skills','Incomplete optional skill setup: default tree data has no installed Skills engine. Decide an explicit Skills batch or remove unused data/API after dependency review; no fake progression claim.');
group('mob_drops_recipes_nether mobdropsrecipes_end mobdropsrecipes_overworld','TEST','loot-progression','Craftable mob drops may bypass optional encounter tiers and currency sinks; review outputs and renewable loops before deciding removals.');
group('biomeswevegone snowy snowrealmagic snowundertrees','KEEP','winter-and-biomes','Retain diverse biomes and one Overworld snow authority. Alpha.4 generated varied snowy seeds; authored climate/coverage rules are separate from pending player comfort and canopy gameplay checks.');
group('sereneseasons','TEST','winter-and-agriculture','Alpha.4 fixes mid-winter, disables crop infertility and overlapping weather/snow/temperature changes. Dedicated load passed; retain provisionally pending actual player farming and seasonal integration checks.');
group('dynamictrees geophilic','TEST','vegetation','Generated alongside BWG/Tectonic on representative disposable seeds; seasonal tree penalties disabled. Retain provisionally pending fruit/growth playtests and measured generation cost.');
group('alexscaves twilightforest','KEEP','exploration','Distinct exploration depth and established boss/thematic content; retain pending dedicated-server and dimension/loot tests.');
group('deeperdarker','REMOVE','dimensions',"Replace Otherside with Blue Skies as a deliberate bounded dimension roster; preserve vanilla Deep Dark, choose Twilight + Everbright + Everdawn for varied expeditions.");
group('the_afterdark','REMOVE','dimensions',"Remove the second resource-heavy dark expedition dimension, overlapping Otherside/vanilla Deep Dark; selected roster is Twilight + Everbright + Everdawn.");
group('additionalstructures mr_dungeons_andtaverns explorify medieval_buildings mes mns mvs realmrpg_skeletons',
  'TEST','structure-density','Retain distinct landmark/ruin candidates after the alpha.4 structure reductions and multiple seed samples. Common Additional Structures scatter is sparser; loot, wider density and gameplay remain provisional.');
group('dungeoncrawl','REMOVE','structure-curation',"Remove the extra multi-level spawner maze family: generated alongside YUNG dungeons in seed 1001 and repeats vanilla salt 10387313. Keep YUNG upgrades, curated D&T/MVS landmarks and expedition dimensions for encounter variety; no performance improvement claim.");
group('medievalend','REMOVE','structure-curation',"Remove the second End settlement/ruin family; retain Moog End Structures and YUNG End Island as the coherent End exploration palette.");
group('medieval_nether','REMOVE','structure-curation',"Remove the extra Nether building family; retain Moog Nether Structures, vanilla bastions and YUNG fortresses instead of three overlapping building suites.");

group('betterdeserttemples betterdungeons betterendisland betterjungletemples bettermineshafts betterfortresses betteroceanmonuments betterstrongholds betterwitchhuts yungsbridges yungsextras',
  'KEEP','vanilla-structure-overhauls','Use the coherent YUNG overhaul family as a structure anchor; test spacing and overlap with optional extra structure sets.');
group('lootintegrations lootintegrations_yungs','TEST','loot-integration','Inspect injected loot for progression bypass and duplication alongside structure curation before approving content tables.');
group('mca','TEST','settlements','Retain candidate social/settlement play, but profile villagers and investigate trade-viewer errors before approving for 5–10 players. MineColonies remains a separate optional experiment.');
group('ftbquests ftbxmodcompat','KEEP','quest-framework','Validated framework foundation; keep ordinary FTB team semantics explicit and prototype independent personal/world progression separately.');
group('carryon comforts cozy doubledoors kleeslabs lapisreserve netherportalfix peaceful_hunger polymorph torchmaster tombstone tradingpost travelerscompass voicechat waystones xpbook barteringstation skiing',
  'KEEP','multiplayer-and-QoL','Useful accessibility, transport, graves, trade or multiplayer convenience; retain and test interactions with claims/PvP/cold later.');
group('advancementplaques ambientenvironment ambientsounds appleskin beb betteradvancements betteranimationscollection betterf3 betterthirdperson beautiful_potions catalogue chat_heads cherishedworlds clickadv configured controlling emojiful enchdesc entity_model_features entity_texture_features equipmentcompare fallingleaves highlighter immersiveui inventoryhud itemphysic jade jearchaeology jei journeymap justenoughprofessions justzoom loadingbackgrounds mousetweaks notenoughanimations pickupnotifier tipsmod toastcontrol visuality weaponmaster_ydm',
  'KEEP','client-presentation-and-accessibility','Supports readable UI, recipes, navigation, ambience or presentation; retain in client distribution and exclude from server only with side/dependency evidence.');
group('jeresources','TEST','recipe-viewer','Logs show repeated VillagerWrapper NoSuchElementException; keep resource/drop visibility while evaluating a targeted villager-category fix or upstream update.');
group('embeddium oculus','KEEP','renderer','Existing high-quality renderer/shader foundation boots; contraptions, guns, spells and no-shader preset still need focused tests.');
group('euphoria_patcher','TEST','shader-patches','Installed 1.7.8 versus selected generated 1.7.4 shader remains inconsistent; choose matching tested presets in the visual batch.');
group('sound_physics_remastered dynamiclights sodiumextras','TEST','client-effects','Check visual value, renderer/shader duplication and performance before final default/low preset selection.');
group('modernfix ferritecore spark entityculling immediatelyfast clumps','KEEP','performance-core','User-selected conservative optimization/profiling foundation; preserve measured baselines and test new interactions individually.');
group('alltheleaks','REMOVE','performance-reduction','Observed constructor initialization error; quarantine this extra leak-fix layer while retaining ModernFix/FerriteCore. No benchmark or sole-cause claim.');
group('badoptimizations','REMOVE','performance-reduction','Observed redirect conflict with Citadel time-of-day handling; remove this extra client optimization layer for a simpler tested baseline.');
group('recipeessentials','REMOVE','performance-reduction','Observed recipe-manager redirect conflict with ModernFix; retain one established recipe-loading optimization path.');
group('fastasyncworldsave smoothchunk','REMOVE','performance-reduction','Remove overlapping additional save-path optimizers before server reliability/rollback testing; retain normal Forge save semantics and ModernFix. No assertion that these caused corruption.');
group('limitedchunks','REMOVE','performance-reduction','Forced chunk cleanup is undesirable during new FTB claims/force-load validation; remove this optional policy layer before testing intentional chunk persistence.');
group('aiimprovements alternate_current betterfpsdist boatbreakfix chunksending clientcrafting connectivity deuf fastipping fastpaintings gpumemleakfix krypton memorysettings mobtimizations myserveriscompatible neruina radium structureessentials yeetusexperimentus',
  'TEST','extra-optimization-and-behavior','Extra optimization, compatibility shim or behavior patch outside the conservative core; inspect owner need, overlap and measurements before retaining. No automatic stacking or blanket removal.');
group('attributefix cleanswing dummmmmmy pickaxetrims startinv wstweaks','KEEP','gameplay-utilities','Small utility, equipment feedback or accessible safety feature; retain provisionally and balance within the relevant combat/onboarding batch.');
group('amendments betterarcheology explorerscompass lootr naturescompass patchouli pingwheel','KEEP','exploration-and-shared-play','Exploration, archaeology, documentation, instanced loot and player coordination support multiple community roles; retain with encounter/recipe integration.');
group('defaultoptions fancymenu timeondisplay','KEEP','client-preset-and-presentation','Retain readable presentation and deliberate pack-default support; exclude personal client settings from release source.');
group('fusion','DEPENDENCY','rendering-library','Connected Glass declares this client rendering dependency; retain for selected building content.');
group('betterburning vanillabackport','TEST','behavior-overlap','Additional vanilla behavior/backport changes need interaction checks, including fire balance and observed Supplementaries zombie-horse mixin overlap.');

function value(text,key) { return text.match(new RegExp('(?:^|\\n)\\s*'+key+'\\s*=\\s*(?:"([^"\\n]*)"|\'([^\'\\n]*)\'|(true|false))'))?.slice(1).find(x=>x!==undefined) ?? null; }
function deps(m) { return (m.embedded.modsToml||'').split(/\[\[dependencies\./).slice(1).map(block=>({modId:value(block,'modId'),range:value(block,'versionRange'),required:value(block,'mandatory')==='true',side:value(block,'side')||'BOTH'})); }
const incoming = new Map();
for(const m of original.mods) for(const d of deps(m).filter(d=>d.required)) { const owners=incoming.get(d.modId)||[];owners.push(m.mods.map(x=>x.modId).join('+')||m.filename);incoming.set(d.modId,owners); }
const byCf = new Map(original.mods.map(m=>[m.curseforge.projectId,m]));
const byMr = new Map(original.mods.filter(m=>versions[m.sha1]).map(m=>[versions[m.sha1].project_id,m]));
for(const owner of original.mods) {
  const targets=[...(owner.curseforge.dependencies||[]).filter(d=>d.type===3).map(d=>byCf.get(d.addonId)),...(versions[owner.sha1]?.dependencies||[]).filter(d=>d.dependency_type==='required').map(d=>byMr.get(d.project_id))].filter(Boolean);
  for(const target of targets)for(const id of target.mods.length?target.mods.map(x=>x.modId):target.filename.startsWith('kotlinforforge-')?['kotlinforforge']:[]) {const owners=incoming.get(id)||[];owners.push(owner.mods.map(x=>x.modId).join('+')||owner.filename);incoming.set(id,owners);}
}
for(const owner of original.mods)if(owner.embedded.modLoader==='kotlinforforge'){const owners=incoming.get('kotlinforforge')||[];owners.push(owner.mods.map(x=>x.modId).join('+')||owner.filename);incoming.set('kotlinforforge',owners);}
// Content definitions also establish a dependency even when the mod metadata makes it optional.
incoming.set('itemfilters',[...(incoming.get('itemfilters')||[]),'Inherited FTB Quests tag tasks (config/ftbquests/quests/chapters)']);
const missing=[];
const mods = original.mods.map(m=>{
  const ids=m.mods.map(x=>x.modId);
  const primary=ids[0] || (m.filename.startsWith('kotlinforforge-')?'kotlinforforge':m.filename);
  const rule=rules.get(primary);if(!rule){missing.push(primary);return null;}
  const v=versions[m.sha1];const p=v?projects.get(v.project_id):null;
  return {filename:m.filename,modIds:ids,versions:ids.length?m.mods.map(x=>x.resolvedVersion):[m.filename.match(/^kotlinforforge-(.+)-all\.jar$/)?.[1]??null],...rule,applied:false,
    sha256:m.sha256,source:m.curseforge,dependencies:deps(m),requiredBy:[...new Set((ids.length?ids:[primary]).flatMap(id=>incoming.get(id)||[]))].sort(),
    nestedMetadata:m.embedded.jarjarMetadata,
    installationSide:{clientDistribution:true,serverDistribution:p&&['required','optional'].includes(p.server_side)?true:p?.server_side==='unsupported'?false:null,
      status:p&&p.server_side!=='unknown'?'publisher-metadata-candidate':'unresolved',clientEnvironment:p?.client_side??'unknown',serverEnvironment:p?.server_side??'unknown',
      evidence:p?[`Exact SHA-1 matches official Modrinth version ${v.id}`,`https://modrinth.com/project/${p.id}/version/${v.id}`,`Publisher environment: client=${p.client_side}, server=${p.server_side}; dedicated-server test still required`]:['Inherited client boots; installation side not established by dependency-side declarations. Server review remains open.']},
    reviewScope:'Initial design/metadata decision; no claim of individual gameplay or dedicated-server testing.'};
});
if(missing.length) { console.error('Unreviewed IDs: '+missing.join(' '));process.exit(1); }
for(const m of mods)if(m.decision==='DEPENDENCY'&&!m.requiredBy.length&&m.modIds.length&&!m.finalReview){m.decision='TEST';m.reason='Support library with no retained top-level required owner found in inspected TOML/CurseForge/Modrinth metadata. Check nested/runtime references before removing; do not assume it is necessary or safe to delete.';}
// Final release review (docs/inventory/final-decisions.json): removals override the initial rule. A removed JAR's
// requiredBy ignores owners removed in the same review, which must leave nothing that stays depending on it.
const finalPath=path.join(root,'docs/inventory/final-decisions.json');
if(fs.existsSync(finalPath)){
  const fin=read('docs/inventory/final-decisions.json').mods;
  const gone=new Set(mods.filter(m=>fin[m.filename]?.decision==='remove').flatMap(m=>m.modIds.length?m.modIds:[m.filename]));
  for(const m of mods){const f=fin[m.filename];if(!f||f.decision!=='remove')continue;
    const staying=m.requiredBy.filter(o=>!o.split('+').every(id=>gone.has(id)));
    if(staying.length){console.error(`${m.filename} is still required by ${staying.join(', ')}`);process.exit(1);}
    Object.assign(m,{decision:'REMOVE',category:m.category,reason:f.reason,requiredBy:[],finalReview:f.batch||'final'});}
  // Other final decisions: keep and configure become KEEP (a library stays DEPENDENCY), investigate stays TEST.
  for(const m of mods){const f=fin[m.filename];if(!f||f.decision==='remove')continue;
    const decision=f.decision==='investigate'?'TEST':m.decision==='DEPENDENCY'?'DEPENDENCY':'KEEP';
    Object.assign(m,{decision,reason:f.reason,finalReview:f.decision});}
}
const removalsPath=path.join(root,'docs/inventory/removals.json');
const removed=fs.existsSync(removalsPath)?read('docs/inventory/removals.json').mods:[];
for(const m of mods) m.applied=m.decision==='REMOVE'?removed.some(r=>r.filename===m.filename):m.decision!=='REPLACE';
const counts={};for(const m of mods)counts[m.decision]=(counts[m.decision]||0)+1;
const report={schemaVersion:1,date:'2026-11-30',status:'initial-curation-not-release-approval',scope:'All 301 original JARs; four framework additions are tracked separately in additions.json.',sideEvidence:'Publisher Modrinth versions found by hashes read from the public GitHub inventory; project environment labels are candidates, not runtime certification. Client distribution includes logical-server mods for singleplayer.',decisionCounts:counts,mods};
fs.writeFileSync(path.join(root,'docs/inventory/curation.json'),JSON.stringify(report,null,2)+'\n');
const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
const rows=[['filename','modIds','versions','decision','applied','category','reason','serverDistribution','sideStatus','dependencies']];
for(const m of mods)rows.push([m.filename,m.modIds.join(';'),m.versions.join(';'),m.decision,m.applied,m.category,m.reason,m.installationSide.serverDistribution,m.installationSide.status,m.dependencies.map(d=>`${d.modId} ${d.range} ${d.required?'required':'optional'} ${d.side}`).join(';')]);
fs.writeFileSync(path.join(root,'docs/inventory/curation.csv'),rows.map(r=>r.map(quote).join(',')).join('\n')+'\n');
console.log(JSON.stringify({reviewed:mods.length,decisions:counts,exactPublisherSideRecords:mods.filter(m=>m.installationSide.status==='publisher-metadata-candidate').length,unresolvedSides:mods.filter(m=>m.installationSide.status==='unresolved').length}));
