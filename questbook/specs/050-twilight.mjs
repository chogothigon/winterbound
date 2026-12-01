// 0.5.0 Echoes of the Star: Twilight Forest expedition chapter. Run: node tools/Add-Quests.mjs questbook/specs/050-twilight.mjs
// Progression follows Twilight Forest 4.3.2508's own restrictions (data/twilightforest/twilight/restrictions):
// swamp, dark forest and snowy forest open after the Lich; fire swamp after the Labyrinth; the dark tower after the
// Knight Phantoms; the glacier after the Alpha Yeti; the highlands after the Hydra, Ur-Ghast and Snow Queen.
const INTO = '5A27C4B18E93E001', NAGA = '5A27C4B18E93E002', YETI = '5A27C4B18E93E004', LICH = '5A27C4B18E93E006'
const boss = (key, title) => ({ type: 'custom', tags: [`winterbound_boss_${key}`], title, icon: 'minecraft:iron_sword' })

export default [{
  chapter: 'r_twilight.json',
  create: { range: 'twilight', group: 'expeditions', order: 1, title: '&2Expedition: The Twilight Forest', subtitle: 'An optional adventure with its own rules. Each guardian lifts a curse on the next region, and this chapter follows those locks.', icon: 'twilightforest:magic_map' },
  quests: [
    { key: 't_rules', x: 0, y: 0, size: 1.2, scope: 'personal', title: 'Rules of the Twilight', subtitle: 'How the forest decides where you may go', icon: 'twilightforest:twilight_portal_miniature_structure',
      description: [
        'The Twilight Forest is always dusk. Its regions are locked by curses until you defeat the guardian that holds them: the swamp, dark forest and snowy forest wait for the Lich; the fire swamp for the Labyrinth; the glacier for the Alpha Yeti; the highlands for all three late guardians.',
        'A locked region shows a small icon on screen and punishes you (hunger, darkness, fire, frost or acid rain). Teleporting or flying past a curse does not lift it: only progress does.',
        'Next: survey the forest above, or follow the Naga and Lich in First Expeditions.'],
      tasks: [{ type: 'checkmark', title: 'I understand how the regions are locked' }], deps: [INTO] },
    { key: 't_quest_ram', x: 0, y: -3, scope: 'optional', title: 'The Questing Ram', subtitle: 'Optional: a gentle puzzle', icon: 'twilightforest:quest_ram_trophy',
      description: [
        '&7Optional.&r Somewhere in the forest a great ram waits in a quiet grove. Feed it one block of every colour of wool and it rewards you with treasure.',
        'No fighting needed: bring dyes and sheep, or trade for wool. Success is the ram\'s celebration and its gift.',
        'Completing this for the first time on the server recovers a Star Fragment.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:quest_ram', criterion: '' }], deps: ['t_rules'] },
    { key: 't_cartographer', x: 3, y: -3, scope: 'optional', title: 'Twilight Cartographer', subtitle: 'Optional: walk five unlocked regions', icon: 'minecraft:filled_map',
      description: [
        '&7Optional.&r Explore the open heart of the forest: the oak forest, firefly forest, mushroom forest, oak savannah and spooky forest are all safe from the start.',
        'A Magic Map (below right) shows biomes and landmarks; a boat helps across the lakes. Success is standing in each region once.',
        'The first full survey on the server recovers a Star Fragment.'],
      tasks: [
        { type: 'biome', biome: 'twilightforest:forest' }, { type: 'biome', biome: 'twilightforest:firefly_forest' },
        { type: 'biome', biome: 'twilightforest:mushroom_forest' }, { type: 'biome', biome: 'twilightforest:oak_savannah' },
        { type: 'biome', biome: 'twilightforest:spooky_forest' }], deps: ['t_rules'] },
    { key: 't_maps', x: 6, y: -3, scope: 'optional', title: 'Magic Maps', subtitle: 'Optional: find landmarks from afar', icon: 'twilightforest:magic_map_focus',
      description: [
        '&7Optional.&r A Magic Map Focus (raven feather, torchberries and glowstone) turns paper into a Magic Map that marks biomes and every landmark nearby, including boss strongholds.',
        'Use it to plan routes to the Lich Tower or Labyrinth instead of wandering into locked regions.',
        'Success: a filled Magic Map in hand.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:magic_map', criterion: '' }], deps: ['t_cartographer'] },
    { key: 't_hills', x: 3, y: -5.5, scope: 'optional', title: 'Hollow Hills', subtitle: 'Optional: a first dungeon', icon: 'twilightforest:armor_shard',
      description: [
        '&7Optional.&r Grassy mounds with a dark doorway hide treasure, spawners and redcaps. Defeat a redcap inside a small hollow hill.',
        'Bring torches: break the spawners before looting. Larger hills hold sappers and wraiths, and better ore.',
        'Next: take what you find back to the settlement.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:hill1', criterion: '' }], deps: ['t_cartographer'] },
    { key: 't_naga_armor', x: -3, y: 3, scope: 'optional', title: 'Naga Scale Armour', subtitle: 'Optional: armour from the first guardian', icon: 'twilightforest:naga_chestplate',
      description: [
        '&7Optional.&r Naga scales make a sturdy chestplate and leggings, often the first real upgrade in the forest.',
        'The Naga guardian is in First Expeditions; scales can also be shared by friends. This quest teaches the recipe, it does not prove a victory.',
        'Next: armour up before the Lich Tower.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:naga_armors', criterion: '' }], deps: [NAGA] },
    { key: 't_swamp', x: 3, y: 0, scope: 'personal', title: 'The Swamp Labyrinth', subtitle: 'Open after the Lich', icon: 'twilightforest:mazestone',
      description: [
        'With the Lich defeated, the swamp\'s hunger curse is lifted. Hidden beneath it is a stone Labyrinth full of minotaurs and maze slimes.',
        'Look for a low stone entrance in the swamp. Bring food, a pickaxe and plenty of torches. Success: stand inside the Labyrinth.',
        'Common mistake: digging through the walls. Mazestone is very slow to mine without the Mazebreaker.'],
      tasks: [{ type: 'structure', structure: 'twilightforest:labyrinth' }], deps: ['t_rules', LICH] },
    { key: 't_minoshroom', x: 6, y: 0, scope: 'mastery', size: 1.4, title: '&5The Minoshroom', subtitle: 'Mastery: the Labyrinth\'s heart', icon: 'twilightforest:minoshroom_trophy',
      description: [
        '&5Optional mastery.&r Deep in the Labyrinth the Minoshroom guards its stroganoff. It charges and swings a huge axe: step aside and strike after a charge.',
        'Credit goes to everyone who wounds it and is nearby when it falls. Eating its Meef Stroganoff lifts the fire swamp\'s curse for you.',
        'Recognised with a Frost Token.'],
      tasks: [boss('minoshroom', 'Help defeat the Minoshroom')], deps: ['t_swamp'] },
    { key: 't_hydra', x: 9, y: 0, scope: 'mastery', size: 1.4, title: '&5The Hydra of the Fire Swamp', subtitle: 'Mastery: a three-headed guardian', icon: 'twilightforest:hydra_trophy',
      description: [
        '&5Optional mastery.&r The Hydra lairs in a cave in the fire swamp. Fire resistance and a ranged or reach weapon help: strike the heads, keep moving, and watch for mortar blasts.',
        'Its blood and scales make fiery equipment. A difficult group fight; the multiplayer balance is not yet tested.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('hydra', 'Help defeat the Hydra')], deps: ['t_minoshroom'] },
    { key: 't_fiery', x: 12, y: 0, scope: 'optional', title: 'Fiery Steel', subtitle: 'Optional: Hydra-forged ingots', icon: 'twilightforest:fiery_ingot',
      description: [
        '&7Optional.&r Fiery blood or tears combined with iron make Fiery Ingots for tools and armour that resist fire.',
        'A strong upgrade for the late branches, deliberately behind the Hydra. Possession only shows you have the metal.'],
      tasks: [{ type: 'item', item: 'twilightforest:fiery_ingot' }], deps: ['t_hydra'] },
    { key: 't_pedestal', x: 3, y: 3, scope: 'personal', title: 'A Trophy on the Pedestal', subtitle: 'Open after the Lich', icon: 'twilightforest:trophy_pedestal',
      description: [
        'The Knight Stronghold lies under the dark forest, whose darkness lifts after the Lich. Inside, a trophy pedestal waits.',
        'Place any boss trophy on it to awaken the stronghold. The trophy can be a friend\'s: it opens the way, it does not prove a victory.',
        'Next: the Knight Phantoms will rise.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:progress_trophy_pedestal', criterion: '' }], deps: ['t_rules', LICH] },
    { key: 't_knights', x: 6, y: 3, scope: 'mastery', size: 1.4, title: '&5The Knight Phantoms', subtitle: 'Mastery: six spectral knights', icon: 'twilightforest:knight_phantom_trophy',
      description: [
        '&5Optional mastery.&r Six phantom knights appear one after another with swords, axes and pickaxes. Fight in the open, keep a shield ready and heal between waves.',
        'You need to have wounded six of them and been nearby as each fell. Defeating them lifts the darkness from the forest centre.',
        'Recognised with a Frost Token.'],
      tasks: [{ type: 'custom', tags: ['winterbound_boss_knight_phantom'], title: 'Help defeat 6 Knight Phantoms', icon: 'minecraft:iron_sword' }], deps: ['t_pedestal'] },
    { key: 't_ghast_trap', x: 9, y: 3, scope: 'optional', title: 'The Ghast Trap', subtitle: 'Optional: bring the Ur-Ghast down', icon: 'twilightforest:ghast_trap',
      description: [
        '&7Optional.&r The Dark Tower\'s ghastlings feed a Ghast Trap. Kill small ghasts near an inactive trap until it glows, then activate it with redstone.',
        'In the Ur-Ghast\'s room the traps pull it down within reach of your blade or spell.',
        'Success: you activated a trap.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:ghast_trap', criterion: '' }], deps: ['t_knights'] },
    { key: 't_ur_ghast', x: 12, y: 3, scope: 'mastery', size: 1.4, title: '&5The Ur-Ghast', subtitle: 'Mastery: the crying tower', icon: 'twilightforest:ur_ghast_trophy',
      description: [
        '&5Optional mastery.&r At the top of the Dark Tower the Ur-Ghast fires volleys and weeps fiery tears. Use the ghast traps, keep cover, and strike whenever it is pinned.',
        'Its Fiery Tears complete the second late branch.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('ur_ghast', 'Help defeat the Ur-Ghast')], deps: ['t_ghast_trap'] },
    { key: 't_arctic', x: 3, y: 6, scope: 'optional', title: 'Arctic Fur', subtitle: 'Optional: dress like a yeti hunter', icon: 'twilightforest:arctic_chestplate',
      description: [
        '&7Optional.&r Yetis in the snowy forest caves drop Arctic Fur, which makes warm dyeable armour.',
        'Good preparation for the glacier, and a fine Christmas jumper. Possession shows the craft, not the hunt.'],
      tasks: [{ type: 'item', item: 'twilightforest:arctic_chestplate' }], deps: [LICH] },
    { key: 't_glacier', x: 6, y: 6, scope: 'personal', title: 'The Glacier', subtitle: 'Open after the Alpha Yeti', icon: 'twilightforest:aurora_block',
      description: [
        'Beyond the snowy forest lies a glacier, frozen until the Alpha Yeti falls (Yeti\'s Lair, First Expeditions). Its frost curse slows and chills you.',
        'Warm clothing helps. In the middle stands the Aurora Palace, its walls glowing with shifting colour.',
        'Success: reach the Aurora Palace.'],
      tasks: [{ type: 'structure', structure: 'twilightforest:aurora_palace' }], deps: [YETI] },
    { key: 't_snow_queen', x: 9, y: 6, scope: 'mastery', size: 1.6, title: '&5The Snow Queen', subtitle: 'Mastery: the heart of the winter story', icon: 'twilightforest:snow_queen_trophy',
      description: [
        '&5Optional mastery.&r Whoever rules the Aurora Palace may know why the North froze. The Snow Queen summons ice cores, hurls blizzards and drops ice from above. Break her shields and strike when she descends.',
        'This is the most important adventure in the WinterBound story, but never required: the community can recover the Northern Star without it.',
        'The first victory on the server recovers a Star Fragment. Recognised with two Frost Tokens.'],
      tasks: [boss('snow_queen', 'Help defeat the Snow Queen')], deps: ['t_glacier'] },
    { key: 't_highlands', x: 15, y: 3, scope: 'personal', title: 'The Highlands', subtitle: 'Open after all three late guardians', icon: 'twilightforest:uberous_soil',
      description: [
        'Acid rain falls on the highlands until you have the Hydra, Ur-Ghast and Snow Queen victories (or their trophies). Twilight Forest checks all three.',
        'Success: the forest recognises your three branches. Next: the troll caves under the highlands.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:progress_merge', criterion: '' }], deps: ['t_hydra', 't_ur_ghast', 't_snow_queen'] },
    { key: 't_troll', x: 18, y: 3, scope: 'optional', title: 'Troll Caves', subtitle: 'Optional: the deep caves', icon: 'twilightforest:trollsteinn',
      description: [
        '&7Optional.&r Under the highlands, troll caves glitter with ore. Trolls hurl boulders: fight one inside a troll cave.',
        'Bring a good pickaxe and light. Success: a troll defeated in its cave.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:troll', criterion: '' }], deps: ['t_highlands'] },
    { key: 't_lamp', x: 21, y: 3, scope: 'optional', title: 'The Lamp of Cinders', subtitle: 'Optional: burn the thorns', icon: 'twilightforest:lamp_of_cinders',
      description: [
        '&7Optional.&r A troll guards the Lamp of Cinders, which burns away the thorns on the way to the final plateau.',
        'Twilight Forest counts the lamp in your inventory, so a friend can lend it.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:progress_troll', criterion: '' }], deps: ['t_troll'] },
    { key: 't_unfinished', x: 24, y: 3, scope: 'personal', title: 'Beyond the Thornlands', subtitle: 'Where the forest ends, for now', icon: 'twilightforest:thorn_rose',
      description: [
        'The Final Castle on the plateau is unfinished in this version of the Twilight Forest: there is no final guardian to face.',
        'Explore it as a ruin if you like. The rest of the Endless Winter story continues back home, in the Observatory and the coming Longest Night.'],
      tasks: [{ type: 'checkmark', title: 'I know the castle has no ending yet' }], deps: ['t_lamp'] }
  ]
}]
