// 0.6.0 The Longest Night: event chapter plus preparation quests in existing chapters.
// Run: node tools/Add-Quests.mjs questbook/specs/060-longest-night.mjs
const OBS = '5A27C4B18E933009', GUARD = '5A27C4B18E93300A', FRAGS = '5A27C4B18E93300B'
const night = (tag, title, icon) => ({ type: 'custom', tags: [`winterbound_night_${tag}`], title, icon })

export default [
  {
    chapter: 'v_longest_night.json',
    create: { range: 'night', group: 'our_winter', order: 3, title: '&9The Longest Night', subtitle: 'Raise the Star Ward, staff its stations and hold it until dawn. Every role has a station; Story difficulty can be played alone.', icon: 'winterbound:lantern_of_the_longest_night' },
    quests: [
      { key: 'forecast', x: 0, y: 0, size: 1.2, scope: 'personal', title: 'The Observatory\'s Forecast', subtitle: 'What is coming', icon: 'minecraft:spyglass',
        description: [
          'With the Observatory watching, the Winter Guard ready and the fragments of the Northern Star gathered, the astronomers see it plainly: one night is coming that will not end on its own. The shadow that broke the Star will try to put out the last light.',
          'The settlement will meet it at a place of its choosing, the Star Ward, not in anyone\'s home. Nothing begins until you decide.',
          'Use /winterbound night at any time to see what is still needed.'],
        tasks: [{ type: 'checkmark', title: 'I have read the forecast' }] },
      { key: 'ward', x: 3, y: 0, scope: 'personal', title: 'Raise the Star Ward', subtitle: 'Build the core', icon: 'winterbound:star_ward',
        description: [
          'Craft a Star Ward from amethyst blocks, a hand-ground Star Lens, gold and the Star Shard keepsake everyone received when the fragments were found.',
          'Choose open, fairly flat Overworld ground well away from homes and machines: enemies arrive 20 blocks out on every side and walk across the arena. Place the core; it reports what it found.'],
        tasks: [{ type: 'item', item: 'winterbound:star_ward' }], deps: ['forecast'] },
      { key: 'site', x: 6, y: 0, scope: 'personal', title: 'A Site Approved', subtitle: 'Confirm the Star Ward', icon: 'minecraft:bell',
        description: [
          'The host or an operator confirms the site (click the link the core shows, or /winterbound night site confirm). Confirmation is the promise that nobody\'s build is inside the arena.',
          'Success: the Star Ward site is confirmed. The event never builds, breaks or resets terrain; only its own Ward Lanterns change.'],
        tasks: [night('site', 'A confirmed Star Ward site', 'winterbound:star_ward')], deps: ['ward'] },
      { key: 'prepare', x: 9, y: 0, scope: 'personal', title: 'Choose a Difficulty', subtitle: 'Story, Standard or Hard', icon: 'minecraft:compass',
        description: [
          '&lStory&r: five waves, a sturdy ward, long respites; built to be played alone. &lStandard&r: six waves for a group of friends. &lHard&r: seven waves, a weaker ward and short respites.',
          'Right-click the Star Ward and click a difficulty. Enemy numbers are set by how many players are at the ward when you prepare, and never rise when someone logs in later.',
          'Every difficulty counts for the story. Extra Star Fragments beyond twelve strengthen the ward a little.'],
        tasks: [{ type: 'checkmark', title: 'I know what the difficulties mean' }], deps: ['site'] },
      { key: 'survive', x: 12.5, y: 0, size: 1.6, scope: 'community', title: '&6Survive the Longest Night', subtitle: 'Community: Act V', icon: 'winterbound:lantern_of_the_longest_night',
        description: [
          '&6Community milestone.&r Hold the Star Ward until dawn on any difficulty. Victory is permanent: it opens Christmas Reborn for everyone, and everyone (including later arrivals) receives the Lantern of the Longest Night.',
          'Failing costs nothing the settlement has built: the ward rests, then you try again.'],
        tasks: [{ type: 'custom', tags: ['winterbound_longest_night'], title: 'The night survived (all settlers)', icon: 'winterbound:lantern_of_the_longest_night' }], deps: [OBS, GUARD, FRAGS] },
      { key: 'infirmary', x: 3, y: -3, scope: 'personal', title: 'Station: the Infirmary', subtitle: 'Healing for everyone at the ward', icon: 'winterbound:ward_infirmary',
        description: [
          'Place a Ward Infirmary within 16 blocks of the Star Ward. During the night, use it with medicine (golden carrots, glistering melon, honey, golden apples, healing potions, broth or chicken soup).',
          'Each delivery gives everyone at the ward regeneration. A healer keeps the defenders standing without ever drawing a sword.'],
        tasks: [{ type: 'item', item: 'winterbound:ward_infirmary' }], deps: ['site'] },
      { key: 'workshop', x: 6, y: -3, scope: 'personal', title: 'Station: the Workshop', subtitle: 'Repairs for the ward', icon: 'winterbound:ward_workshop',
        description: [
          'A Ward Workshop turns parts into repairs: iron, sheets, cogs, shafts, alloy, stone bricks, walls, bars or planks restore a little integrity; precision mechanisms, Star Lenses, electron tubes and clockwork springs restore much more.',
          'Repairs per wave are limited, so a steady engineer matters more than a full chest.'],
        tasks: [{ type: 'item', item: 'winterbound:ward_workshop' }], deps: ['site'] },
      { key: 'mess', x: 9, y: -3, scope: 'personal', title: 'Station: the Mess Hall', subtitle: 'Warm food for the watch', icon: 'winterbound:ward_mess',
        description: [
          'Serve meals, Railway Crew Rations, hot cocoa, eggnog, bread, cookies, pie or gingerbread at the Ward Mess Hall. Everyone at the ward is fed and gains resistance for a while.',
          'Cooks are as important as fighters: a fed guard takes less damage.'],
        tasks: [{ type: 'item', item: 'winterbound:ward_mess' }], deps: ['site'] },
      { key: 'lanterns', x: 12, y: -3, scope: 'personal', title: 'Station: Ward Lanterns', subtitle: 'Keep the light', icon: 'winterbound:ward_lantern',
        description: [
          'Place up to eight Ward Lanterns around the Star Ward. Each wave the dark snuffs some of them, and every snuffed lantern slowly drains the ward.',
          'Relight a snuffed lantern with a torch, lantern, candle, glowstone dust or festive lights. The simplest and one of the most useful jobs of the night.'],
        tasks: [{ type: 'item', item: 'winterbound:ward_lantern', count: 4 }], deps: ['site'] },
      { key: 'r_defense', x: 0, y: -6, scope: 'optional', title: 'Night Watch: Defender', subtitle: 'Optional: hold the line', icon: 'minecraft:shield',
        description: ['&7Optional.&r Defeat event enemies or block their attacks with a raised shield. Blocks count only when a hit actually strikes your shield. Any weapon or spell counts.'],
        tasks: [night('role_defense_10', 'Earn 10 defence points', 'minecraft:shield')], deps: ['forecast'] },
      { key: 'r_medicine', x: 3, y: -6, scope: 'optional', title: 'Night Watch: Healer', subtitle: 'Optional: tend the wounded', icon: 'minecraft:golden_carrot',
        description: ['&7Optional.&r Deliver medicine at the Infirmary during the night.'],
        tasks: [night('role_medicine_6', 'Earn 6 healer points', 'minecraft:golden_carrot')], deps: ['infirmary'] },
      { key: 'r_repair', x: 6, y: -6, scope: 'optional', title: 'Night Watch: Engineer', subtitle: 'Optional: mend the ward', icon: 'create:precision_mechanism',
        description: ['&7Optional.&r Repair the ward at the Workshop during the night.'],
        tasks: [night('role_repair_6', 'Earn 6 engineer points', 'create:cogwheel')], deps: ['workshop'] },
      { key: 'r_meals', x: 9, y: -6, scope: 'optional', title: 'Night Watch: Cook', subtitle: 'Optional: feed the watch', icon: 'farmersdelight:hot_cocoa',
        description: ['&7Optional.&r Serve food at the Mess Hall during the night.'],
        tasks: [night('role_meals_6', 'Earn 6 cook points', 'minecraft:bread')], deps: ['mess'] },
      { key: 'r_light', x: 12, y: -6, scope: 'optional', title: 'Night Watch: Lantern Bearer', subtitle: 'Optional: keep the lights on', icon: 'minecraft:lantern',
        description: ['&7Optional.&r Relight snuffed Ward Lanterns during the night. No equipment needed beyond a torch.'],
        tasks: [night('role_light_6', 'Relight 6 lanterns', 'minecraft:torch')], deps: ['lanterns'] },
      { key: 'recovery', x: 3, y: 3.5, scope: 'personal', title: 'If the Ward Falls', subtitle: 'Failure and recovery', icon: 'minecraft:respawn_anchor',
        description: [
          'If the ward\'s integrity reaches zero, the night ends: enemies vanish, lanterns relight and the ward rests briefly before another attempt. No project, fragment or reward is lost.',
          'If everyone leaves or the world closes mid-night, the attempt pauses and can resume from the last wave you cleared. A host or operator can also abandon an attempt with /winterbound night abandon.'],
        tasks: [{ type: 'checkmark', title: 'I know how to recover' }], deps: ['site'] },
      { key: 'first', x: 6, y: 3.5, scope: 'personal', title: 'The First Waves', subtitle: 'Hold through wave two', icon: 'minecraft:iron_sword',
        description: [
          'Begin the night and hold through the second wave. Enemies come from the arena edge and march on the ward; one that reaches it strikes it and is lost. Meet them out in the arena, not beside the core.',
          'Zombies and strays come first: they test the defenders while the support stations learn their rhythm. Success: you were at the ward as wave two was cleared.'],
        tasks: [night('wave_2', 'Clear wave 2', 'minecraft:iron_sword')], deps: ['site'] },
      { key: 'mid', x: 9, y: 3.5, scope: 'personal', title: 'The Middle of the Night', subtitle: 'Hold through wave four', icon: 'twilightforest:arctic_fur',
        description: ['Husks join the strays, and on harder nights armoured Rime Guards too. Keep the lanterns lit and the workshop busy. Success: wave four cleared.'],
        tasks: [night('wave_4', 'Clear wave 4', 'twilightforest:arctic_fur')], deps: ['first'] },
      { key: 'dawn', x: 12.5, y: 3.5, scope: 'personal', title: 'Dawn', subtitle: 'Personal: you stood your watch', icon: 'winterbound:night_watch_medal',
        description: [
          'Survive the night and earn at least six station or defence points. The Frost Herald leads the last wave.',
          'Your Night Watch Medal and Frost Token arrive once, the first time; replays are for fun.'],
        tasks: [night('victory_any', 'Survive a night with a real contribution', 'winterbound:night_watch_medal')], deps: ['mid'] },
      { key: 'supporter', x: 0, y: 3.5, scope: 'optional', title: 'A Watch Without a Blade', subtitle: 'Optional: carry the light to dawn', icon: 'minecraft:lantern',
        description: ['&7Optional.&r Reach dawn with at least six support points and no defence points in that attempt. Feed the watch, tend the wounded, repair damage or relight the ward. Any difficulty counts; you never have to defeat an enemy to earn your medal.'],
        tasks: [night('support_victory', 'A victory through support alone', 'minecraft:lantern')], deps: ['recovery'] },
      { key: 'standard', x: 15.5, y: 2, size: 1.4, scope: 'mastery', title: '&5A Standard Night', subtitle: 'Mastery: six waves', icon: 'minecraft:golden_sword',
        description: ['&5Optional mastery.&r Survive on Standard, meant for a group of friends. Two Frost Tokens the first time.'],
        tasks: [night('victory_standard', 'Survive a Standard night', 'minecraft:golden_sword')], deps: ['dawn'] },
      { key: 'hard', x: 15.5, y: 5, size: 1.4, scope: 'mastery', title: '&5The Hardest Night', subtitle: 'Mastery: seven waves', icon: 'winterbound:star_ward_trophy',
        description: ['&5Optional mastery.&r Survive on Hard: a weaker ward, shorter respites and more enemies. Three Frost Tokens and the Star Ward Trophy the first time.'],
        tasks: [night('victory_hard', 'Survive a Hard night', 'winterbound:star_ward_trophy')], deps: ['dawn'] },
      { key: 'flawless', x: 18.5, y: 2, size: 1.4, scope: 'mastery', title: '&5An Unbroken Ward', subtitle: 'Mastery: three-quarters strong', icon: 'minecraft:amethyst_cluster',
        description: ['&5Optional mastery.&r Reach dawn with the ward at three-quarters of its integrity or more.'],
        tasks: [night('flawless', 'Win with 75% integrity', 'minecraft:amethyst_cluster')], deps: ['standard'] },
      { key: 'allroles', x: 18.5, y: 5, size: 1.4, scope: 'mastery', title: '&5Every Station Manned', subtitle: 'Mastery: all five roles', icon: 'minecraft:bell',
        description: ['&5Optional mastery.&r In one victorious night, earn points as a defender, healer, engineer, cook and lantern bearer yourself.'],
        tasks: [night('all_roles', 'All five roles in one victory', 'minecraft:bell')], deps: ['hard'] }
    ]
  },
  { chapter: 'e_craft_hearth.json', quests: [
    { key: 'h_cocoa', x: 12, y: 12.5, scope: 'personal', title: 'Cocoa for the Night Watch', subtitle: 'Warm drinks by the dozen', icon: 'farmersdelight:hot_cocoa',
      description: ['Brew eight cups of hot cocoa for the Mess Hall. Each cup served at the Star Ward feeds everyone there and steadies them.', 'This shows you have the cocoa; serving it is the night\'s work.'],
      tasks: [{ type: 'item', item: 'farmersdelight:hot_cocoa', count: 8 }], deps: ['5A27C4B18E93700E'] },
    { key: 'h_rations', x: 12, y: 15, scope: 'personal', title: 'Rations for the Long Night', subtitle: 'Crew rations, again', icon: 'winterbound:railway_ration',
      description: ['Pack sixteen Railway Crew Rations: they feed the Winter Guard, the Mess Hall and anyone who travels to the ward.'],
      tasks: [{ type: 'item', item: 'winterbound:railway_ration', count: 16 }], deps: ['h_cocoa'] }
  ] },
  { chapter: 'f_craft_architecture.json', quests: [
    { key: 'a_ward', x: 9, y: 12.5, scope: 'optional', title: 'A Ward Worth Defending', subtitle: 'Optional: decorate the Star Ward', icon: 'christmasfestivity:christmas_tree',
      description: ['&7Optional, self-guided.&r Build around the Star Ward: a gate, walls and towers, shelters, garlands and a tree. Keep the arena open enough to move, and never inside anyone\'s home.', 'The book cannot check a building.'],
      tasks: [{ type: 'checkmark', title: 'We decorated the Star Ward' }], deps: ['5A27C4B18E93C00F'] }
  ] },
  { chapter: 'g_craft_engineering.json', quests: [
    { key: 'g_parts', x: 0, y: 10, scope: 'personal', title: 'Fine Parts for the Ward', subtitle: 'Precision repairs', icon: 'create:precision_mechanism',
      description: ['Precision mechanisms, Star Lenses, electron tubes and clockwork springs repair the Star Ward far more than plain iron. Make four precision mechanisms for the Workshop.', 'This shows the parts; the repair happens at the Ward Workshop.'],
      tasks: [{ type: 'item', item: 'create:precision_mechanism', count: 4 }], deps: ['5A27C4B18E938007'] }
  ] },
  { chapter: 'h_craft_sorcery.json', quests: [
    { key: 'm_light', x: 0, y: 11, scope: 'optional', title: 'A Light That Holds', subtitle: 'Optional: the Light glyph', icon: 'ars_nouveau:glyph_light',
      description: ['&7Optional.&r Learn Ars Nouveau\'s Light glyph. Conjured lights keep the dark back around the ward while the Lantern Bearers work.'],
      tasks: [{ type: 'item', item: 'ars_nouveau:glyph_light' }], deps: ['5A27C4B18E934014'] }
  ] },
  { chapter: 'd_christmas_spirit.json', quests: [
    { key: 'x_watchgifts', x: 14.5, y: 2.5, scope: 'personal', title: 'Gifts for the Night Watch', subtitle: 'Five gifts given', icon: 'winterbound:wrapped_gift',
      description: ['Give five gifts before the Longest Night: to friends who unwrap them, or to villagers. A warm reminder of what the ward protects.'],
      tasks: [{ type: 'custom', tags: ['winterbound_gifts_5'], title: 'Give 5 gifts', icon: 'winterbound:wrapped_gift' }], deps: ['5A27C4B18E939007'] }
  ] },
  { chapter: 'k_field_guide.json', quests: [
    { key: 'f_night', x: 0, y: 5, scope: 'personal', title: 'The Longest Night', subtitle: 'How the event works', icon: 'winterbound:star_ward',
      description: [
        'The Longest Night opens when the Observatory, the Winter Guard and the twelve Star Fragments are complete. Players raise a Star Ward on open ground, a host confirms the site, and stations are placed around it.',
        'Right-click the core for status and choices. A boss bar shows the ward\'s integrity and the wave. Enemies come only from the arena edge and are removed when the night ends; they drop nothing and give no boss or skill credit.',
        'Failure is never permanent. Victory on any difficulty opens Christmas Reborn.'],
      tasks: [{ type: 'checkmark', title: 'Got it' }] }
  ] },
  { chapter: 'u_collections.json', quests: [
    { key: 'c_night', x: 9, y: 3, scope: 'optional', title: 'Keepsakes of the Night', subtitle: 'Lantern and medal', icon: 'winterbound:night_watch_medal',
      description: ['&7Optional collection.&r The Lantern of the Longest Night and a Night Watch Medal, side by side on a shelf.'],
      tasks: [{ type: 'item', item: 'winterbound:lantern_of_the_longest_night' }, { type: 'item', item: 'winterbound:night_watch_medal' }],
      rewards: [{ type: 'item', item: 'minecraft:item_frame', count: 2 }] }
  ] }
]
