// 0.5.0 Echoes of the Star: Overworld, cave, Nether and End expeditions appended to First Expeditions.
// Location advancements verified in the installed jars: nova_structures (Dungeons and Taverns) find_tavern and
// nether/powder_snow_keep, alexscaves gingerbread_town, minecraft end/find_end_city and nether/find_fortress|find_bastion.
const PRISON = '5A27C4B18E93E005'

export default [{
  chapter: 'l_expeditions.json',
  quests: [
    { key: 'o_compass', x: 0, y: 7.5, scope: 'optional', title: 'Finding the Way', subtitle: 'Optional: compasses that search', icon: 'explorerscompass:explorerscompass',
      description: [
        '&7Optional.&r An Explorer\'s Compass points to the nearest structure you choose (villages, taverns, ruins, prisons); a Nature\'s Compass finds biomes.',
        'Pair one with waystones and a sled and the far North becomes reachable. Success: craft an Explorer\'s Compass.',
        'Next: map the far corners of the Overworld.'],
      tasks: [{ type: 'item', item: 'explorerscompass:explorerscompass' }], deps: [PRISON] },
    { key: 'o_cartographer', x: 3, y: 7.5, scope: 'optional', title: 'Cartographer of the North', subtitle: 'Optional: six distant landscapes', icon: 'minecraft:filled_map',
      description: [
        '&7Optional.&r Visit the ice spikes, frozen peaks, mushroom fields, badlands, a jungle and a cherry grove. Most are far from home in an always-winter world.',
        'A Nature\'s Compass, boats and waystones make it a journey rather than a slog. No fighting needed.',
        'The first complete survey on the server recovers a Star Fragment.'],
      tasks: [
        { type: 'biome', biome: 'minecraft:ice_spikes' }, { type: 'biome', biome: 'minecraft:frozen_peaks' }, { type: 'biome', biome: 'minecraft:mushroom_fields' },
        { type: 'biome', biome: 'minecraft:badlands' }, { type: 'biome', biome: 'minecraft:jungle' }, { type: 'biome', biome: 'minecraft:cherry_grove' }],
      deps: ['o_compass'] },
    { key: 'o_tavern', x: 6, y: 7.5, scope: 'optional', title: 'A Warm Tavern', subtitle: 'Optional: rest on the road', icon: 'minecraft:barrel',
      description: [
        '&7Optional.&r Roadside taverns stand in many biomes, with beds, food and sometimes a job for travellers. Find one and step inside.',
        'A good place to set a waystone between settlements.'],
      tasks: [{ type: 'advancement', advancement: 'nova_structures:adventure/find_tavern', criterion: '' }], deps: ['o_cartographer'] },
    { key: 'o_sherd', x: 3, y: 10, scope: 'optional', title: 'Unearthed', subtitle: 'Optional: archaeology', icon: 'minecraft:brush',
      description: [
        '&7Optional.&r Suspicious sand and gravel around ruins hide pottery sherds and relics. Craft a brush and sweep gently until something appears.',
        'Success: you brushed a sherd out of the ground.'],
      tasks: [{ type: 'advancement', advancement: 'minecraft:adventure/salvage_sherd', criterion: '' }], deps: ['o_cartographer'] },
    { key: 'o_candy', x: 6, y: 10, scope: 'optional', title: 'The Gingerbread Town', subtitle: 'Optional: a festive cave', icon: 'alexscaves:gingerbread_crumbs',
      description: [
        '&7Optional.&r Somewhere underground lies the Candy Cavity, a whole cave of sweets. In its heart stands a gingerbread town.',
        'A Cave Map from a cartographer\'s trade or an underground explorer helps. Watch for the gummy creatures.',
        'The first visitor on the server recovers a Star Fragment.'],
      tasks: [{ type: 'advancement', advancement: 'alexscaves:alexscaves/gingerbread_town', criterion: '' }], deps: ['o_cartographer'] },
    { key: 'o_caves', x: 9, y: 10, scope: 'optional', title: 'Delver of Strange Caves', subtitle: 'Optional: three hidden worlds', icon: 'alexscaves:cave_map',
      description: [
        '&7Optional.&r Beneath the snow are caves unlike any other: primordial jungles with dinosaurs, magnetic caverns and the sorrowful forlorn hollows.',
        'Success: stand in each of the three. Bring light, food and a way back up.'],
      tasks: [{ type: 'biome', biome: 'alexscaves:primordial_caves' }, { type: 'biome', biome: 'alexscaves:magnetic_caves' }, { type: 'biome', biome: 'alexscaves:forlorn_hollows' }],
      deps: ['o_candy'] },
    { key: 'o_deep_dark', x: 12, y: 10, scope: 'optional', title: 'Silence Below', subtitle: 'Optional: the deep dark', icon: 'minecraft:sculk_sensor',
      description: [
        '&7Optional.&r Deep beneath the mountains the sculk spreads. Sneak, wear wool boots and never wake the warden.',
        'A test of patience, not strength. The first visitor on the server recovers a Star Fragment.'],
      tasks: [{ type: 'biome', biome: 'minecraft:deep_dark' }], deps: ['o_caves'] },
    { key: 'n_nether', x: 0, y: 13, scope: 'personal', title: 'Into the Nether', subtitle: 'A warm and dangerous place', icon: 'minecraft:obsidian',
      description: [
        'An obsidian frame lit with flint and steel opens the Nether. Bring fire resistance if you can, gold armour for piglins, and never sleep in a bed there.',
        'Success: arrive in the Nether. Mark your portal before exploring.'],
      tasks: [{ type: 'dimension', dimension: 'minecraft:the_nether' }] },
    { key: 'n_fortress', x: 3, y: 13, scope: 'optional', title: 'The Fortress', subtitle: 'Optional: blazes and wither skeletons', icon: 'minecraft:nether_bricks',
      description: [
        '&7Optional.&r Nether fortresses hold blaze spawners (blaze rods for brewing and the End) and wither skeletons.',
        'Success: step inside a fortress.'],
      tasks: [{ type: 'advancement', advancement: 'minecraft:nether/find_fortress', criterion: '' }], deps: ['n_nether'] },
    { key: 'n_bastion', x: 6, y: 13, scope: 'optional', title: 'Remnants of a Bastion', subtitle: 'Optional: piglin treasure', icon: 'minecraft:gilded_blackstone',
      description: [
        '&7Optional.&r Bastions are piglin strongholds full of gold. Wear gold armour, avoid the brutes and loot carefully.',
        'Success: step inside a bastion.'],
      tasks: [{ type: 'advancement', advancement: 'minecraft:nether/find_bastion', criterion: '' }], deps: ['n_fortress'] },
    { key: 'n_keep', x: 9, y: 13, scope: 'optional', title: 'Snow in the Nether', subtitle: 'Optional: a frozen keep', icon: 'minecraft:powder_snow_bucket',
      description: [
        '&7Optional.&r Somewhere in the Nether stands a keep that has kept a patch of powder snow. Find it and step into the snow.',
        'Is the Endless Winter reaching even here? The first explorer on the server recovers a Star Fragment.'],
      tasks: [{ type: 'advancement', advancement: 'nova_structures:nether/powder_snow_keep', criterion: '' }], deps: ['n_bastion'] },
    { key: 'e_end', x: 0, y: 15.5, scope: 'personal', title: 'The End', subtitle: 'Beyond the stronghold portal', icon: 'minecraft:ender_eye',
      description: [
        'Eyes of Ender lead to a stronghold and its portal. The End is the dragon\'s island: arrive prepared, with blocks, a bow or spells and a way home (a bed does not work there).',
        'Success: arrive in the End. The dragon fight is in Legendary Hunts.'],
      tasks: [{ type: 'dimension', dimension: 'minecraft:the_end' }], deps: ['n_fortress'] },
    { key: 'e_city', x: 3, y: 15.5, scope: 'optional', title: 'The Outer Islands', subtitle: 'Optional: an End city', icon: 'minecraft:purpur_block',
      description: [
        '&7Optional.&r Once someone has defeated the dragon, gateways lead to the outer islands and their purple cities. Throw an ender pearl into a gateway to cross.',
        'The first visitor on the server recovers a Star Fragment.'],
      tasks: [{ type: 'advancement', advancement: 'minecraft:end/find_end_city', criterion: '' }], deps: ['e_end'] }
  ]
}]
