// 0.5.0 Echoes of the Star: expert and mastery objectives that tie each specialisation to the wider world.
export default [
  { chapter: 'g_craft_engineering.json', quests: [
    { key: 'g_express', x: -3, y: 7.5, size: 1.4, scope: 'mastery', title: '&5The Long Haul Express', subtitle: 'Mastery: 600 blocks in one ride', icon: 'create:controls',
      description: [
        '&5Optional mastery.&r Build a line long enough to matter: at least 600 blocks between stations. Ride (or drive) a train the whole way without getting off.',
        'Signals, a schedule and a second station turn it into a real service for the settlement\'s freight contract.',
        'The first long-haul run on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [{ type: 'custom', tags: ['winterbound_rail_journey'], title: 'Ride a train 600 blocks in one trip', icon: 'create:track' }], deps: ['5A27C4B18E938016'] }
  ] },
  { chapter: 'p_storage_logistics.json', quests: [
    { key: 'p_patterns', x: 9, y: 2.5, scope: 'personal', title: 'Patterns for Everything', subtitle: 'Encode what you make often', icon: 'ae2:pattern_encoding_terminal',
      description: [
        'A Pattern Encoding Terminal writes crafting and processing patterns. Place them in a Pattern Provider next to your machines (or a molecular assembler) and the network can make the item on request.',
        'Start with something boring and frequent: iron sheets, bread, toy parts.'],
      tasks: [{ type: 'advancement', advancement: 'ae2:main/pattern_encoding_terminal', criterion: '' }], deps: ['5A27C4B200010009'] },
    { key: 'p_recursive', x: 15, y: 2.5, size: 1.4, scope: 'mastery', title: '&5Crafting Chains', subtitle: 'Mastery: multi-step autocrafting', icon: 'ae2:crafting_unit',
      description: [
        '&5Optional mastery.&r Request an item whose ingredients must themselves be crafted, and let the crafting CPU plan the whole chain.',
        'Ordinary community participation never needs digital storage; this is convenience for those who enjoy it.'],
      tasks: [{ type: 'advancement', advancement: 'ae2:main/recursive', criterion: '' }], deps: ['5A27C4B20001000B'] }
  ] },
  { chapter: 'h_craft_sorcery.json', quests: [
    { key: 'm_rituals', x: 15, y: 1.2, size: 1.4, scope: 'mastery', title: '&5Keeper of the Rituals', subtitle: 'Mastery: five rituals of your own', icon: 'ars_nouveau:ritual_brazier',
      description: [
        '&5Optional mastery.&r Start five rituals on braziers you placed yourself: overgrowth for the farms, warming, sunrise, whatever the settlement needs.',
        'Magical research feeds the Observatory\'s search. The first keeper on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [{ type: 'custom', tags: ['winterbound_rituals_5'], title: 'Activate 5 rituals on your own braziers', icon: 'ars_nouveau:ritual_brazier' }], deps: ['5A27C4B18E934006'] },
    { key: 'm_healer', x: 0, y: 8.5, scope: 'personal', title: 'A Healer\'s Kit', subtitle: 'Support magic for the Winter Guard', icon: 'irons_spellbooks:greater_healing_potion',
      description: [
        'Brew a Greater Healing potion from Iron\'s Spells alchemy, or learn Heal and Healing Circle for your spellbook. Healers keep expeditions alive.',
        'Healing supplies are welcome in the Winter Guard. Success: hold a Greater Healing potion.'],
      tasks: [{ type: 'item', item: 'irons_spellbooks:greater_healing_potion' }], deps: ['5A27C4B18E93400A'] },
    { key: 'm_catacombs', x: -3, y: 8.5, scope: 'optional', title: 'Dungeon Delving', subtitle: 'Optional: follow the Wayward Compass', icon: 'irons_spellbooks:wayward_compass',
      description: [
        '&7Optional.&r A Wayward Compass points toward catacombs where old spellbooks and inks lie with the dead. Enter the catacombs.',
        'Their master, the Dead King, waits in Legendary Hunts.'],
      tasks: [{ type: 'advancement', advancement: 'irons_spellbooks:irons_spellbooks/enter_catacombs', criterion: '' }], deps: ['5A27C4B18E934011'] }
  ] },
  { chapter: 'i_craft_steel.json', quests: [
    { key: 's_veteran', x: 0, y: 10, size: 1.4, scope: 'mastery', title: '&5Shield Wall Veteran', subtitle: 'Mastery: 25 blocked attacks', icon: 'magistuarmory:iron_heatershield',
      description: [
        '&5Optional mastery.&r Block 25 hostile attacks with a raised shield. The Winter Guard will need people who can hold a line.',
        'Counted by the server only when a real hostile creature strikes your shield.'],
      tasks: [{ type: 'custom', tags: ['winterbound_shield_blocks_25'], title: 'Block 25 hostile attacks', icon: 'minecraft:shield' }], deps: ['5A27C4B18E935009'] },
    { key: 's_knightmetal', x: 12, y: 5, scope: 'optional', title: 'Knightmetal', subtitle: 'Optional: armour from the stronghold', icon: 'twilightforest:knightmetal_chestplate',
      description: [
        '&7Optional.&r Armour shards from the Knight Stronghold in the Twilight Forest forge into knightmetal, heavy armour that rewards a defender.',
        'A smith\'s expedition upgrade. Possession shows the craft.'],
      tasks: [{ type: 'item', item: 'twilightforest:knightmetal_chestplate' }], deps: ['5A27C4B18E935008'] }
  ] },
  { chapter: 'j_craft_powder.json', quests: [
    { key: 'j_marksman', x: 12, y: 7.5, size: 1.4, scope: 'mastery', title: '&5Marksman of the North', subtitle: 'Mastery: 25 hostile creatures', icon: 'tacz:ammo',
      description: [
        '&5Optional mastery.&r Defeat 25 hostile creatures with firearms. Count your ammunition: every round was manufactured.',
        'Firearms are always optional. Some foes resist them (Ignis), and the skylands weaken imported weapons.'],
      tasks: [{ type: 'custom', tags: ['winterbound_gun_kills_25'], title: 'Defeat 25 hostiles with firearms', icon: 'tacz:ammo' }], deps: ['5A27C4B18E93600C'] }
  ] },
  { chapter: 'e_craft_hearth.json', quests: [
    { key: 'e_twilight', x: 12, y: 10, scope: 'optional', title: 'A Twilight Dinner', subtitle: 'Optional: cook from another world', icon: 'twilightforest:cooked_venison',
      description: [
        '&7Optional.&r Venison, meef and the forest\'s strange experiments make hearty expedition food. Cook and eat a Twilight meal.',
        'Next: supply the Winter Guard\'s provisions route.'],
      tasks: [{ type: 'advancement', advancement: 'twilightforest:twilight_dinner', criterion: '' }], deps: ['5A27C4B18E93700E'] }
  ] },
  { chapter: 'f_craft_architecture.json', quests: [
    { key: 'f_shelter', x: 9, y: 10, scope: 'optional', title: 'An Expedition Shelter', subtitle: 'Optional: a refuge on the road', icon: 'comforts:sleeping_bag_white',
      description: [
        '&7Optional, self-guided.&r Build a small shelter on a long route: a bed or sleeping bag, a fire or heater, a chest of food and a waystone.',
        'The book cannot check a building. Share it: shelters make expeditions possible for everyone.'],
      tasks: [{ type: 'checkmark', title: 'I built a shelter others can use' }], deps: ['5A27C4B18E93C00C'] }
  ] },
  { chapter: 'q_wildlife.json', quests: [
    { key: 'w_eagle', x: 12, y: 0, scope: 'optional', title: 'Falconry', subtitle: 'Optional: a bald eagle', icon: 'alexsmobs:falconry_glove',
      description: [
        '&7Optional.&r Tame a bald eagle with fish, then use a falconry glove and hood to send it scouting.',
        'A companion for explorers who map the North.'],
      tasks: [{ type: 'advancement', advancement: 'alexsmobs:alexsmobs/tame_bald_eagle', criterion: '' }], deps: ['5A27C4B200020005'] },
    { key: 'w_grizzly', x: 12, y: 2.5, scope: 'optional', title: 'A Bear of Your Own', subtitle: 'Optional: a grizzly friend', icon: 'minecraft:salmon',
      description: [
        '&7Optional.&r Grizzly bears can be befriended with patience and salmon. A great companion for a cold cabin.',
        'Success: tame a grizzly bear.'],
      tasks: [{ type: 'advancement', advancement: 'alexsmobs:alexsmobs/tame_grizzly_bear', criterion: '' }], deps: ['5A27C4B20002000A'] }
  ] },
  { chapter: 'd_christmas_spirit.json', quests: [
    { key: 'x_gifts10', x: 11.5, y: 2.5, size: 1.4, scope: 'mastery', title: '&5Gifts for the Whole Village', subtitle: 'Mastery: ten gifts given', icon: 'winterbound:wrapped_gift',
      description: [
        '&5Optional mastery.&r Give ten wrapped gifts: hand-wrapped gifts unwrapped by friends, or any gift handed to a villager (one per villager per day).',
        'Automated factories may wrap; giving is still personal. The first generous soul on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [{ type: 'custom', tags: ['winterbound_gifts_10'], title: 'Give 10 gifts', icon: 'winterbound:wrapped_gift' }], deps: ['5A27C4B18E939007'] }
  ] }
]
