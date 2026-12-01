// 0.5.0 Echoes of the Star: Legendary Hunts. Optional, tiered boss encounters from installed mods (see docs/COMBAT-TIERS.md).
// Credit is boss participation: wound the boss and be within range when it dies, in Survival/Adventure.
// Locations come from each mod's own structures (cataclysm worldgen/structure, irons_spellbooks catacombs/citadel).
const boss = (key, title) => ({ type: 'custom', tags: [`winterbound_boss_${key}`], title, icon: 'minecraft:iron_sword' })
const PRISON = '5A27C4B18E93E005'

export default [{
  chapter: 't_hunts.json',
  create: { range: 'hunts', group: 'expeditions', order: 3, title: '&4Legendary Hunts', subtitle: 'Optional boss encounters in four tiers. Choose your own path; no community goal requires any single one.', icon: 'cataclysm:ignitium_ingot' },
  quests: [
    { key: 'h_tiers', x: -3.5, y: 3.75, size: 1.2, scope: 'personal', title: 'Choosing a Hunt', subtitle: 'How the tiers work', icon: 'minecraft:writable_book',
      description: [
        'Columns run from early (left) to legendary (right). Early hunts suit iron or steel, a bow or novice spells; legendary hunts expect enchanted netherite-class kit, potions and friends.',
        'Some bosses resist certain styles: Ignis ignores arrows and bullets, the Wither shrugs off arrows when its armour is up (bullets still hurt it), and Blue Skies weakens imported gear. Melee, firearms and magic each have hunts they suit best.',
        'Everyone who wounds a boss and is nearby when it falls gets credit. Hunts in groups have not yet been balanced for several players.'],
      tasks: [{ type: 'checkmark', title: 'I know what each tier expects' }] },
    { key: 'h_elder', x: 0, y: 0, scope: 'mastery', size: 1.4, title: '&5The Elder Guardian', subtitle: 'Tier 1: ocean monuments', icon: 'minecraft:prismarine_shard',
      description: [
        '&5Tier 1 hunt.&r Ocean monuments hold three Elder Guardians that tire you with mining fatigue. Water breathing, a door or sponge pocket and a good blade are enough.',
        'An early test of preparation more than raw strength.'],
      tasks: [boss('elder_guardian', 'Help defeat an Elder Guardian')], deps: ['h_tiers'] },
    { key: 'h_umvuthi', x: 0, y: 2.5, scope: 'mastery', size: 1.4, title: '&5Umvuthi, the Sunbird', subtitle: 'Tier 1: the savanna throne', icon: 'mowziesmobs:sol_visage',
      description: [
        '&5Tier 1 hunt.&r In a savanna village of masked Umvuthana sits their chief. Defeat his followers, then Umvuthi himself, avoiding his sun beams.',
        'A long journey from the snow: plan it with waystones.'],
      tasks: [boss('umvuthi', 'Help defeat Umvuthi')], deps: ['h_tiers'] },
    { key: 'h_dead_king', x: 0, y: 5, scope: 'mastery', size: 1.4, title: '&5The Dead King', subtitle: 'Tier 1-2: the catacombs', icon: 'minecraft:skeleton_skull',
      description: [
        '&5Tier 1-2 hunt.&r A Wayward Compass from Iron\'s Spells leads to the catacombs, where the Dead King waits in his tomb. He raises the dead and swings a great scythe.',
        'Holy spells and smite blades work well here.'],
      tasks: [boss('dead_king', 'Help defeat the Dead King')], deps: ['h_tiers'] },
    { key: 'h_wither', x: 4, y: 0, scope: 'mastery', size: 1.4, title: '&5The Wither', subtitle: 'Tier 2: a summoned terror', icon: 'minecraft:wither_skeleton_skull',
      description: [
        '&5Tier 2 hunt.&r Three wither skeleton skulls on soul sand summon the Wither. Summon it far from any settlement, deep underground or in the Nether, never near homes.',
        'At half health it gains armour that turns aside arrows (bullets and blades still hurt). Bring milk and healing.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('wither', 'Help defeat the Wither')], deps: ['h_elder'] },
    { key: 'h_monstrosity', x: 4, y: 2.5, scope: 'mastery', size: 1.4, title: '&5The Netherite Monstrosity', subtitle: 'Tier 2: the soul blacksmith', icon: 'cataclysm:monstrous_horn',
      description: [
        '&5Tier 2 hunt.&r In a Nether forge called the Soul Blacksmith a hulking construct guards netherite secrets. It is heavily armoured: armour-piercing weapons and patience help.',
        'The first victory on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [boss('netherite_monstrosity', 'Help defeat the Netherite Monstrosity')], deps: ['h_umvuthi'] },
    { key: 'h_dragon', x: 4, y: 5, scope: 'mastery', size: 1.4, title: '&5The Ender Dragon', subtitle: 'Tier 2-3: the End', icon: 'minecraft:dragon_head',
      description: [
        '&5Tier 2-3 hunt.&r Destroy the end crystals on the obsidian pillars, then strike the dragon when it perches. Pumpkins protect you from endermen.',
        'Its defeat opens the gateways to the outer islands for everyone.',
        'The first victory on the server recovers a Star Fragment. Recognised with two Frost Tokens.'],
      tasks: [boss('ender_dragon', 'Help defeat the Ender Dragon')], deps: ['h_dead_king'] },
    { key: 'h_maledictus', x: 8, y: 0, scope: 'mastery', size: 1.4, title: '&5Maledictus', subtitle: 'Tier 3: the frosted prison', icon: 'cataclysm:cursium_ingot',
      description: [
        '&5Tier 3 hunt.&r In the Frosted Prison (First Expeditions) a cursed warrior is chained. Maledictus flies, leaps and calls phantom weapons. A winter legend for a snowy world.',
        'Recognised with a Frost Token.'],
      tasks: [boss('maledictus', 'Help defeat Maledictus')], deps: ['h_wither', PRISON] },
    { key: 'h_ignis', x: 8, y: 2.5, scope: 'mastery', size: 1.4, title: '&5Ignis', subtitle: 'Tier 3: the burning arena', icon: 'cataclysm:ignitium_ingot',
      description: [
        '&5Tier 3 hunt.&r Ignis guards the Burning Arena in the Nether. Arrows and bullets do not harm it: melee or magic only. Fire resistance is essential.',
        'Recognised with two Frost Tokens.'],
      tasks: [boss('ignis', 'Help defeat Ignis')], deps: ['h_monstrosity'] },
    { key: 'h_tyros', x: 8, y: 5, scope: 'mastery', size: 1.4, title: '&5Echo of Tyros', subtitle: 'Tier 3: the first flamebearer', icon: 'minecraft:blaze_powder',
      description: [
        '&5Tier 3 hunt.&r Deep in a ruined citadel of Iron\'s Spells burns the echo of Tyros, a fire mage of great power. Frost spells and fire resistance help.',
        'Recognised with a Frost Token.'],
      tasks: [boss('tyros', 'Help defeat the Echo of Tyros')], deps: ['h_dragon'] },
    { key: 'h_harbinger', x: 12, y: 0, scope: 'mastery', size: 1.4, title: '&5The Harbinger', subtitle: 'Legendary: the ancient factory', icon: 'cataclysm:witherite_ingot',
      description: [
        '&5Legendary hunt.&r Beneath an ancient factory waits a wither-powered machine with lasers, missiles and a death beam. For experienced, well-equipped groups.',
        'Recognised with two Frost Tokens.'],
      tasks: [boss('harbinger', 'Help defeat the Harbinger')], deps: ['h_maledictus'] },
    { key: 'h_ender_guardian', x: 12, y: 2.5, scope: 'mastery', size: 1.4, title: '&5The Ender Guardian', subtitle: 'Legendary: the ruined citadel', icon: 'cataclysm:void_core',
      description: [
        '&5Legendary hunt.&r In the End\'s ruined citadel an armoured guardian throws void runes and blocks. Bring slow falling and a way to reach it.',
        'Recognised with two Frost Tokens.'],
      tasks: [boss('ender_guardian', 'Help defeat the Ender Guardian')], deps: ['h_ignis'] },
    { key: 'h_leviathan', x: 12, y: 5, scope: 'mastery', size: 1.4, title: '&5The Leviathan', subtitle: 'Legendary: the sunken city', icon: 'cataclysm:abyssal_egg',
      description: [
        '&5Legendary hunt.&r Under the ocean lies a sunken city and its abyssal serpent. Water breathing and a way to fight underwater are mandatory.',
        'Recognised with two Frost Tokens.'],
      tasks: [boss('leviathan', 'Help defeat the Leviathan')], deps: ['h_tyros'] },
    { key: 'h_remnant', x: 15, y: 2.5, scope: 'mastery', size: 1.4, title: '&5The Ancient Remnant', subtitle: 'Legendary: the cursed pyramid', icon: 'cataclysm:necklace_of_the_desert',
      description: [
        '&5Legendary hunt.&r In a cursed desert pyramid sleeps a skeletal giant that summons sandstorms. The hardest hunt in this chapter.',
        'Recognised with two Frost Tokens.'],
      tasks: [boss('ancient_remnant', 'Help defeat the Ancient Remnant')], deps: ['h_ender_guardian'] }
  ]
}]
