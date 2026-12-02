// 0.5.0 Echoes of the Star: Act IV community projects and their personal companion quests (The Endless Winter).
// Community diamonds mirror the ledger; the questTask IDs in 25_campaign_definitions.js must match their task IDs.
const RAILWAY = '5A27C4B18E933006'
const contributed = (pid, title, icon) => ({ type: 'custom', tags: [`winterbound_contributed_${pid}`], title, icon })

export default [{
  chapter: 'c_our_winter.json',
  quests: [
    { key: 'obs', x: 10.5, y: 0, size: 1.6, scope: 'community', title: '&6Establish the Northern Observatory', subtitle: 'Community: Act IV begins', icon: 'minecraft:spyglass',
      description: [
        '&6Community project.&r With the railway joining the homesteads, the settlers can finally study the strange sky. Somewhere out there lie the shards of the Northern Star.',
        'Offer at any Hearth Offering Box: building stone, glass, hand-ground lenses and instruments, books and maps, arcane supplies, finds from other lands, or copper coins. Every route has a small daily limit, so many hands finish it faster than one.',
        'Part way, everyone receives Star Charts; when it is complete the Observatory is established and the search for the fragments begins. Instruments and expedition finds count for much more than glass and stone.'],
      tasks: [{ type: 'custom', tags: ['winterbound_northern_observatory'], title: 'Shared progress (all settlers)', icon: 'minecraft:spyglass' }], deps: [RAILWAY] },
    { key: 'guard', x: 14, y: -1.6, size: 1.6, scope: 'community', title: '&6Prepare the Winter Guard', subtitle: 'Community: ready for the Longest Night', icon: 'minecraft:shield',
      description: [
        '&6Community project.&r The Observatory sees something coming with the Longest Night. The settlement prepares: arms and armour, arrows and ammunition, healing, provisions, warm clothing and wall stone.',
        'Nobody has to fight. A cook\'s rations and a tailor\'s furs count as much as a smith\'s blades. No raid will strike your homes: this is preparation.',
        'Part way the guard is mustered; when it is complete it is ready. Arms, healing, provisions, warm clothes and fortifications each supply only part.'],
      tasks: [{ type: 'custom', tags: ['winterbound_winter_guard'], title: 'Shared progress (all settlers)', icon: 'minecraft:shield' }], deps: ['obs'] },
    { key: 'frags', x: 14, y: 1.6, size: 1.6, scope: 'community', title: '&6Recover the Star Fragments', subtitle: 'Community: shards of light', icon: 'winterbound:star_shard',
      description: [
        '&6Community project.&r Each shard returns when someone on the server first completes one of many remarkable deeds: a Twilight guardian, a skyland discovery, a far journey, a sky survey, a long rail run, ten gifts given, or the Observatory and Winter Guard themselves.',
        'Fragments cannot be offered or crafted. Over half the deeds need no fighting at all, and no single land, boss or role is required.',
        'Use /winterbound fragments to see which shards are found, who found them, and which remain.'],
      tasks: [{ type: 'custom', tags: ['winterbound_star_fragments'], title: 'Fragments recovered (all settlers)', icon: 'winterbound:star_shard' }], deps: ['obs'] },
    { key: 'lens', x: 9, y: 3.6, scope: 'personal', title: 'A Lens Ground by Hand', subtitle: 'Optics for the Observatory', icon: 'winterbound:star_lens',
      description: [
        'Surround an amethyst shard with four glass to grind a Star Lens by hand. Engineers can polish tinted glass with sandpaper instead; mages can imbue glass with source.',
        'Lenses are the richest Observatory offering (instruments route).',
        'Next: chart the sky yourself.'],
      tasks: [{ type: 'item', item: 'winterbound:star_lens' }] },
    { key: 'survey1', x: 11.5, y: 3.6, scope: 'personal', title: 'Charting the Winter Sky', subtitle: 'Your first sky survey', icon: 'winterbound:star_chart',
      description: [
        'Make Star Charts from paper, ink and glowstone (or receive them from the Observatory). At night, outdoors in the Overworld with open sky above, use a chart to survey that part of the sky.',
        'Each region of about 512 by 512 blocks can be surveyed once per person; the chart is used up. Success: one survey.',
        'Common mistake: trying under a roof or during the day. The chart is not used if the sky is hidden.'],
      tasks: [{ type: 'custom', tags: ['winterbound_sky_survey_1'], title: 'Survey the night sky once', icon: 'winterbound:star_chart' }], deps: ['lens'] },
    { key: 'survey5', x: 14, y: 4.8, size: 1.4, scope: 'mastery', title: '&5The Survey Network', subtitle: 'Mastery: five corners of the sky', icon: 'minecraft:spyglass',
      description: [
        '&5Optional mastery.&r Survey the night sky from five different regions of the world. A traveller, a sled and a waystone network make this a pleasant winter journey.',
        'The first surveyor on the server recovers a Star Fragment. Recognised with a Frost Token.'],
      tasks: [{ type: 'custom', tags: ['winterbound_sky_survey_5'], title: 'Survey five different regions', icon: 'winterbound:star_chart' }], deps: ['survey1'] },
    { key: 'obs_help', x: 12.25, y: -4.2, scope: 'personal', title: 'Help Raise the Observatory', subtitle: 'Make one offering', icon: 'winterbound:hearth_offering',
      description: [
        'Offer anything the Observatory accepts at a Hearth Offering Box: a stack of stone bricks or glass is enough. Shift-use the box to see every project\'s progress.',
        'Success: the ledger records your offering to the Observatory.'],
      tasks: [contributed('northern_observatory', 'Offer something to the Observatory', 'minecraft:spyglass')], deps: ['obs'] },
    { key: 'guard_help', x: 15.75, y: -4.2, scope: 'personal', title: 'Supplies for the Guard', subtitle: 'Make one offering', icon: 'minecraft:golden_carrot',
      description: [
        'Offer anything the Winter Guard accepts: rations, golden carrots, wool, arrows, an iron sword or wall stone. Each route has its own daily limit.',
        'Success: the ledger records your offering to the Winter Guard.'],
      tasks: [contributed('winter_guard', 'Offer something to the Winter Guard', 'minecraft:shield')], deps: ['guard'] },
    { key: 'finder', x: 17.5, y: 1.6, scope: 'personal', title: 'A Shard of Light', subtitle: 'Recover a fragment yourself', icon: 'winterbound:star_shard',
      description: [
        'Be the first on the server to complete one of the fragment deeds. Your name is recorded beside the shard and you receive a Star Shard Keepsake.',
        'If friends already found the easy ones, look at /winterbound fragments: there are always more than the community needs.'],
      tasks: [{ type: 'custom', tags: ['winterbound_fragment_finder'], title: 'Recover a Star Fragment', icon: 'winterbound:star_shard' }], deps: ['frags'] },
    { key: 'obs_build', x: 8.5, y: -5.4, scope: 'optional', title: 'An Observatory of Our Own', subtitle: 'Optional: a building challenge', icon: 'minecraft:copper_block',
      description: [
        '&7Optional, self-guided.&r Offerings fund the Observatory in the story; this is your chance to build one. A dome or tower on high ground, a telescope of copper and glass, a library of charts.',
        'The book cannot check a building, so this is honour-system and carries no reward beyond pride.'],
      tasks: [{ type: 'checkmark', title: 'We built an observatory we are proud of' }], deps: ['obs'] }
  ]
}]
