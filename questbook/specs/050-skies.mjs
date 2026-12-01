// 0.5.0 Echoes of the Star: Everbright and Everdawn (Blue Skies 1.3.31). Run with tools/Add-Quests.mjs.
// Verified: the Gatekeeper sells the Zeal Lighter; portal frames use turquoise (Everbright) or lunar (Everdawn)
// stonebrick from the Gatekeeper's house; non-native weapons and tools are weakened inside both dimensions; dungeons
// block ender pearls, chorus fruit and most block breaking. Summoner/Alchemist guard the blinding dungeons, then the
// Starlit Crusher (nature dungeon) and Arachnarch (poison dungeon).
const boss = (key, title) => ({ type: 'custom', tags: [`winterbound_boss_${key}`], title, icon: 'minecraft:iron_sword' })

export default [{
  chapter: 's_skies.json',
  create: { range: 'skies', group: 'expeditions', order: 2, title: '&bExpedition: Everbright and Everdawn', subtitle: 'Two skylands with their own rules: gear from home is weaker there, so you build again from native wood, stone and gems.', icon: 'blue_skies:zeal_lighter' },
  quests: [
    { key: 'b_gatekeeper', x: 0, y: 0, size: 1.2, scope: 'personal', title: 'The Gatekeeper\'s House', subtitle: 'Find the keeper of the skies', icon: 'blue_skies:zeal_lighter',
      description: [
        'A small stone house in the Overworld (plains, mountains or snow) belongs to the Gatekeeper. Inside are blocks of turquoise and lunar stonebrick, and the Gatekeeper sells a Zeal Lighter for emeralds.',
        'An Explorer\'s Compass or simply travelling helps you find one. Success: stand inside a Gatekeeper\'s house.',
        'Next: build a portal frame like his and light it.'],
      tasks: [{ type: 'structure', structure: '#blue_skies:gatekeeper_houses' }] },
    { key: 'b_everbright', x: 3, y: -2.5, scope: 'personal', title: 'Forever Bright', subtitle: 'The frozen skyland', icon: 'blue_skies:turquoise_stonebrick',
      description: [
        'Build a frame of turquoise stonebrick (like a Nether portal) and light it with the Zeal Lighter. Everbright is cold, starry and snowy.',
        'Bring food and a bed. Your weapons and tools from home are weaker here: plan to craft native ones from Everbright wood and stone.',
        'Success: arrive in Everbright.'],
      tasks: [{ type: 'dimension', dimension: 'blue_skies:everbright' }], deps: ['b_gatekeeper'] },
    { key: 'b_everdawn', x: 3, y: 2.5, scope: 'personal', title: 'Forever Dawn', subtitle: 'The warm skyland', icon: 'blue_skies:lunar_stonebrick',
      description: [
        'A lunar stonebrick frame lit with the Zeal Lighter leads to Everdawn: a warm land of crystal dunes, maple forests and poisonous insects.',
        'The same rule applies: native gear is stronger here than anything you bring.',
        'Success: arrive in Everdawn.'],
      tasks: [{ type: 'dimension', dimension: 'blue_skies:everdawn' }], deps: ['b_gatekeeper'] },
    { key: 'b_both', x: 6, y: 0, scope: 'optional', title: 'Two Skies', subtitle: 'Optional: visit both lands', icon: 'blue_skies:astrolabe',
      description: [
        '&7Optional.&r Enter both Everbright and Everdawn. Their gems, foods and dungeons complement each other, and each blinding dungeon needs the other land\'s materials eventually.',
        'The first traveller to see both on the server recovers a Star Fragment.'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:thinking_with_portals', criterion: '' }], deps: ['b_everbright', 'b_everdawn'] },
    { key: 'b_toolbox', x: 6, y: -5, scope: 'optional', title: 'Native Tools', subtitle: 'Optional: the Tool Box', icon: 'blue_skies:tool_box',
      description: [
        '&7Optional.&r Smelt Falsite or Ventium from Everbright caves and use a Tool Box to fit native heads and handles to your tools.',
        'This is how Blue Skies keeps its own progression: imported swords, guns and spells are weakened, native gear is not.',
        'Success: you used a Tool Box.'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:everbright/use_tool_box', criterion: '' }], deps: ['b_everbright'] },
    { key: 'b_forge', x: 6, y: 5, scope: 'optional', title: 'The Horizonite Forge', subtitle: 'Optional: Everdawn smithing', icon: 'blue_skies:horizonite_forge',
      description: [
        '&7Optional.&r Horizonite from Everdawn makes fiery native tools and a forge that cooks with heat from below.',
        'Possession shows you crafted the forge.'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:everdawn/craft_horizonite_forge', criterion: '' }], deps: ['b_everdawn'] },
    { key: 'b_blinding', x: 9, y: 0, scope: 'personal', title: 'A Wizard\'s Tower', subtitle: 'Blinding dungeons and keystones', icon: 'blue_skies:blinding_key',
      description: [
        'Each land has a tall blinding dungeon. Inside, a keystone and locked doors: clicking a keystone tells the Gatekeeper which key you need, and he will trade it to you.',
        'Ender pearls, chorus fruit and digging through walls do not work inside. Success: enter a blinding dungeon in either land.',
        'Next: the Summoner (Everbright) or the Alchemist (Everdawn).'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:enter_blinding_dungeon', criterion: '' }], deps: ['b_both'] },
    { key: 'b_summoner', x: 12, y: -2.5, scope: 'mastery', size: 1.4, title: '&5The Summoner', subtitle: 'Mastery: Everbright\'s blinding dungeon', icon: 'blue_skies:summoner_trophy',
      description: [
        '&5Optional mastery.&r The Summoner calls minions and teleports. Clear the minions first, then pressure it with native weapons; borrowed Overworld gear is weakened here.',
        'Credit goes to everyone who wounds it and is nearby when it falls.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('summoner', 'Help defeat the Summoner')], deps: ['b_blinding'] },
    { key: 'b_alchemist', x: 12, y: 2.5, scope: 'mastery', size: 1.4, title: '&5The Alchemist', subtitle: 'Mastery: Everdawn\'s blinding dungeon', icon: 'blue_skies:alchemist_trophy',
      description: [
        '&5Optional mastery.&r The Alchemist throws potions and changes the arena. Bring milk or healing, and keep moving between throws.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('alchemist', 'Help defeat the Alchemist')], deps: ['b_blinding'] },
    { key: 'b_nature', x: 15, y: -2.5, scope: 'personal', title: 'Heart of Nature', subtitle: 'The nature dungeon', icon: 'blue_skies:nature_key',
      description: [
        'After the Summoner, the nature dungeon in Everbright opens with its own key. Vines and ents block the way.',
        'Success: enter the nature dungeon.'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:everbright/enter_nature_dungeon', criterion: '' }], deps: ['b_summoner'] },
    { key: 'b_crusher', x: 18, y: -2.5, scope: 'mastery', size: 1.4, title: '&5The Starlit Crusher', subtitle: 'Mastery: the living forest', icon: 'blue_skies:starlit_crusher_trophy',
      description: [
        '&5Optional mastery.&r A giant made of starlit wood. It shakes the ground and grows roots; fight on the move and strike its exposed core.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('starlit_crusher', 'Help defeat the Starlit Crusher')], deps: ['b_nature'] },
    { key: 'b_poison', x: 15, y: 2.5, scope: 'personal', title: 'The Spider\'s Lair', subtitle: 'The poison dungeon', icon: 'blue_skies:poison_key',
      description: [
        'After the Alchemist, the poison dungeon in Everdawn opens. Antidotes or milk are worth their weight here.',
        'Success: enter the poison dungeon.'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:everdawn/enter_poison_dungeon', criterion: '' }], deps: ['b_alchemist'] },
    { key: 'b_arachnarch', x: 18, y: 2.5, scope: 'mastery', size: 1.4, title: '&5The Arachnarch', subtitle: 'Mastery: the spider queen', icon: 'blue_skies:arachnarch_trophy',
      description: [
        '&5Optional mastery.&r The Arachnarch climbs the ceiling and spits venom. Light the room, watch above you and strike when she lands.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('arachnarch', 'Help defeat the Arachnarch')], deps: ['b_poison'] },
    { key: 'b_alchemy', x: 15, y: 5, scope: 'optional', title: 'Alchemy', subtitle: 'Optional: turn the common into gold', icon: 'blue_skies:alchemy_table',
      description: [
        '&7Optional.&r The Alchemy Table transforms items with an Alchemy Scroll. Find a working recipe and make gold.',
        'A research path rather than a fight. The first alchemist to make gold on the server recovers a Star Fragment.'],
      tasks: [{ type: 'advancement', advancement: 'blue_skies:everdawn/alchemy_gold', criterion: '' }], deps: ['b_alchemist'] },
    { key: 'b_wanderer', x: 9, y: 5, scope: 'optional', title: 'Skyland Wanderer', subtitle: 'Optional: six regions of the skies', icon: 'blue_skies:moonstone_lantern',
      description: [
        '&7Optional.&r Walk the brisk meadow, frostbitten forest and slushlands of Everbright, then the crystal dunes, sunset maple forest and shaded woodlands of Everdawn.',
        'No fighting is required, only travel. The first full journey on the server recovers a Star Fragment.'],
      tasks: [
        { type: 'biome', biome: 'blue_skies:brisk_meadow' }, { type: 'biome', biome: 'blue_skies:frostbitten_forest' }, { type: 'biome', biome: 'blue_skies:slushlands' },
        { type: 'biome', biome: 'blue_skies:crystal_dunes' }, { type: 'biome', biome: 'blue_skies:sunset_maple_forest' }, { type: 'biome', biome: 'blue_skies:shaded_woodlands' }],
      deps: ['b_both'] }
  ]
}]
