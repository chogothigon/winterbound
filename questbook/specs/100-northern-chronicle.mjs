// 0.10 final: the Northern Chronicle, Acts II.3 to VI.4, as one storyline of short chapters.
// Run: node tools/Add-Quests.mjs questbook/specs/100-northern-chronicle.mjs
// New chapters use the allocations neighbours ... starstory in questbook/ids.json. Existing quests are moved with their
// IDs, tasks and rewards intact (`move`), recording their original range, so completions, fragment sources, frost
// tokens, accomplishments and campaign questTask IDs keep working. The Cold Sweat hearth moves from Act I to Act III.
//
// Layout: the story spine runs left to right on y = 0; branches sit 2.5 above or below and depend on the spine node
// they hang from. Personal story quests never depend on community diamonds (FTB dependencies would block them);
// project-bound steps use the gift and supplies tasks instead, which are personal.
const item = (item, count) => ({ type: 'item', item, ...(count && count > 1 ? { count } : {}) })
const tag = (value, title, count) => ({ type: 'item', item: { id: 'itemfilters:tag', Count: 1, tag: { value } }, title, ...(count && count > 1 ? { count } : {}) })
const adv = advancement => ({ type: 'advancement', advancement, criterion: '' })
const check = title => ({ type: 'checkmark', title })
const custom = (t, title, icon) => ({ type: 'custom', tags: [t], title, icon })
const dim = dimension => ({ type: 'dimension', dimension })
const book = (title, author, pages) => ({ type: 'item', item: { id: 'minecraft:written_book', Count: 1, tag: { title, author, generation: 0, pages: pages.map(text => JSON.stringify({ text })) } }, count: 1 })
const gift = (pid, title, icon) => custom('winterbound_project_gift_' + pid, title, icon)
const supplies = (pid, title) => custom('winterbound_project_supplies_' + pid, title, 'minecraft:chest')
const helped = (pid, title) => custom('winterbound_contributed_' + pid, title, 'winterbound:hearth_offering')
const SELF = 'The book cannot see buildings, so tick it when it is true.'

// Existing quests referenced below.
const HEARTH_LIT = '5A27C4B200110009'
const BOILER = '5A27C4B18E93B004', HEARTH_QUEST = '5A27C4B18E93B007'
const C = id => '5A27C4B18E93' + id           // legacy community/workshop range helper
const N = id => '5A27C4B2000A' + id           // the Longest Night range
const R = id => '5A27C4B2000B' + id           // Christmas Reborn range

export default [
  // ---- Act I fix: A Home in the Snow no longer waits for the Nether hearth -----------------------------------------
  { chapter: 'a_home.json', quests: [], move: [{ id: '5A27C4B2000E0005', x: 12, y: 0, deps: ['5A27C4B2000E0003', BOILER] }] },

  // ---- Act II.3 Neighbours in the Snow -------------------------------------------------------------------------
  {
    chapter: 'c_neighbours.json',
    create: { range: 'neighbours', group: 'start', order: 6, style: 2, title: '&6Neighbours in the Snow', subtitle: 'Act II, part three. Warmth brings people out of their houses.', icon: 'minecraft:bell' },
    quests: [
      { key: 'nb_open', size: 1.5, x: 0, y: 0, title: '&6Out of the Cold', subtitle: 'Act II, part three', icon: 'minecraft:campfire',
        description: ['With the hall warm, the villagers who kept to their own fires start coming by. Someone brings a pie. Someone asks if the Commission is taking work again.',
          'A town is its people. Meet them, help them and let them help you.'],
        tasks: [check("I'm ready to meet the neighbours")], deps: [HEARTH_LIT] },
      { key: 'nb_names', x: 3, y: -2.5, title: 'Names at the Hearth', subtitle: 'Five villagers, five names', icon: 'minecraft:name_tag',
        description: ['Villagers here have names, families, jobs and moods. Talk to five of them: greet them, ask about their work, find out who is married to whom.',
          'Someone who likes you gives better trades and may help you later. The book cannot hear conversations, so tick it when you have talked to five.'],
        tasks: [check("I've talked with five villagers and know their names")], deps: ['nb_open'] },
      { key: 'nb_errand', x: 3, y: 0, title: "A Neighbour's Errand", subtitle: 'A settlement contract', icon: 'minecraft:carrot',
        description: ['The Commission posts small paid jobs: goods the settlement needs, paid in Hearth Coins. Open a Commission desk, choose &6Settlement contracts&r and click &aDeliver&r next to a job while you carry the goods.',
          'Start with the produce contract: 32 carrots. Jobs reopen every three in-game days, and missing one costs nothing.'],
        tasks: [custom('winterbound_contract_daily_produce', 'Fill the produce contract', 'minecraft:carrot')], deps: ['nb_open'] },
      { key: 'nb_map', x: 3, y: 2.5, title: 'A Map of the Valley', subtitle: 'For the wall of the hall', icon: 'minecraft:filled_map',
        description: ['Newcomers keep getting lost between the houses. Make a map of the land around the hall: paper and a compass make an empty map, and walking around fills it in.',
          'Frame it in the hall so everyone can find their way.'],
        tasks: [item('minecraft:filled_map')], deps: ['nb_open'] },
      { key: 'nb_gift', x: 6, y: -2.5, title: 'A Gift for a Neighbour', subtitle: 'Wrapped, with a ribbon', icon: 'winterbound:wrapped_gift',
        description: ['Wrap a toy with paper and ribbon and give it to another settler or a villager: hand it over, or drop it at their feet.',
          '&cChristmas Spirit&r shows how to make toys and wrapping. The gift counts once it changes hands.'],
        tasks: [custom('winterbound_gift_given', 'Give a wrapped gift', 'winterbound:wrapped_gift')], deps: ['nb_names'] },
      { key: 'nb_coins', x: 6, y: 0, title: 'Paid in Copper', subtitle: 'Four Hearth Coins', icon: 'lightmanscurrency:coin_copper',
        description: ['Contracts pay in copper Hearth Coins, and friends can pay each other for useful work: a meal for a roof, a spell for a machine.',
          'Save four. Nothing you need to survive or build ever costs coins; they are for trading favours. &bTrade&r has more.'],
        tasks: [item('lightmanscurrency:coin_copper', 4)], deps: ['nb_errand'] },
      { key: 'nb_close', size: 1.5, x: 9, y: 0, title: '&6A Town Worth Living In', subtitle: 'People, work and a way home', icon: 'minecraft:bell',
        description: ['People wave when you walk past. There is work to do and coin to earn, and the map in the hall shows where everyone lives.',
          'The Commission Clerk has written a new entry in the register: a list.'],
        tasks: [check('Our town has neighbours who know each other')], deps: ['nb_gift', 'nb_coins', 'nb_map'],
        rewards: [book('Commission Register, page 12', 'The Commission Clerk', [
          'What a town needs, in order:\n\n1. A fire. (Done. Well done.)\n2. People. (Done.)\n3. Roads, so the people can find each other.\n4. Lights, so they can find each other after dark.',
          '5. Water that does not need chopping out of a pond.\n6. A board where notices go, so nobody can say they were not told.\n7. A hall that looks like a hall.\n\nThe Commission recommends doing them in that order. The Commission knows nobody will.'])] }
    ]
  },

  // ---- Act II.4 A Town Worth Saving ----------------------------------------------------------------------------
  {
    chapter: 'c_town.json',
    create: { range: 'townstory', group: 'start', order: 7, style: 2, title: '&6A Town Worth Saving', subtitle: "Act II, part four. Roads, lights, water and a hall: the Clerk's list.", icon: 'minecraft:lantern' },
    quests: [
      { key: 'tw_open', size: 1.5, x: 0, y: 0, title: "&6The Clerk's List", subtitle: 'Act II, part four', icon: 'minecraft:writable_book',
        description: ['The register lists what a town needs: roads, lights, water, a notice board and a proper hall. None of it is hard. All of it together turns houses into a town.',
          'Share the work out. One person paving while another hangs lamps is faster than everyone doing everything.'],
        tasks: [check("I've read the Clerk's list")], deps: ['5A27C4B200120007'] },
      { key: 'tw_roads', x: 3, y: -2.5, title: 'Roads Between the Doors', subtitle: 'Paving that stays clear', icon: 'mcwpaths:cobblestone_basket_weave_paving',
        description: ["Snow buries grass paths, so the old town paved its streets. Macaw's Paths makes paving from stone, bricks and wood at a stonecutter or crafting table.",
          'Make 32 paving blocks of any kind and lay a road from the hall to the nearest houses.'],
        tasks: [tag('winterbound:paving', "Any of Macaw's paving blocks", 32)], deps: ['tw_open'] },
      { key: 'tw_lights', x: 3, y: 0, title: 'Lamps for the Long Dark', subtitle: 'Street lights', icon: 'mcwlights:classic_street_lamp',
        description: ['Winter nights here last most of the day. A street lamp every dozen blocks keeps the roads safe and keeps monsters from spawning on them.',
          'Make four street lamps of any kind: lanterns and fences work too, but these look the part.'],
        tasks: [tag('winterbound:street_lamps', 'Any street lamp', 4)], deps: ['tw_open'] },
      { key: 'tw_well', x: 3, y: 2.5, title: 'Water That Does Not Freeze', subtitle: 'A covered well', icon: 'minecraft:water_bucket',
        description: ['Open water freezes over. Two water sources side by side under a roof, with a fire or a heated room nearby, stay liquid all winter and refill each other.',
          'Build a covered well in the middle of town. ' + SELF],
        tasks: [check('Our town has a covered well that does not freeze')], deps: ['tw_open'] },
      { key: 'tw_board', x: 6, y: -2.5, title: 'Notices for Everyone', subtitle: 'A notice board', icon: 'supplementaries:notice_board',
        description: ['A notice board holds a written book or map for anyone to read. Put one by the hall with the town rules, the map, or the list of who is building what.',
          'Craft one and fill it.'],
        tasks: [item('supplementaries:notice_board')], deps: ['tw_roads'] },
      { key: 'tw_plan', x: 6, y: 2.5, title: 'A Plan for the Town', subtitle: 'The village blueprint', icon: 'mca:blueprint',
        description: ["A blueprint shows the village's buildings, who lives where, and which buildings the villagers still want. Read it to see what the town is missing.",
          'Craft one and look at it in the hall.'],
        tasks: [item('mca:blueprint')], deps: ['tw_well'] },
      { key: 'tw_close', size: 1.5, x: 9, y: 0, title: '&6A Town Worth Saving', subtitle: 'A letter arrives with a trader', icon: 'minecraft:paper',
        description: ['The roads are clear and lit, the well runs, and the board is full of notices. A trader on the south road stops at the hall and leaves a bundle of letters for "whoever runs the Commission now".',
          'One is from Tobias Fenn, the last engineer of the Northern Railway. The line south is not lost. The Commission opens three new projects: the Winter Market, the Great Bakery and, when both are done, the Railway.'],
        tasks: [check('Our town has roads, lights, water and a notice board')], deps: ['tw_board', 'tw_lights', 'tw_plan'],
        rewards: [book('A Letter from the Line', 'T. Fenn', [
          "To whoever opened the Commission register.\n\nI am the last engineer of the Northern Railway. I'm writing because somebody finally lit the hall, and I saw the smoke from the hills.",
          'What the line needs, in order:\n1. Trade, so there is a reason to run trains.\n2. Bread, so the crews can eat.\n3. Machines: water wheels, presses, brass. Brass needs fire hotter than any forge in the North.',
          'That fire is underground, through a portal of black glass. I went once. Go prepared.\n4. Track. A great deal of track.\n\nI will write again when I see a market.\n- Tobias Fenn'])] }
    ]
  },

  // ---- Act III.1 The Winter Market (the old Rebuilding the North chapter, keeping its file and ID) --------------
  {
    chapter: 'c_our_winter.json',
    quests: [
      { key: 'mk_open', size: 1.5, x: 0, y: 0, title: '&6The Market Charter', subtitle: 'Act III, part one', icon: 'minecraft:paper',
        description: ['In the bundle from the trader is the old market charter: a rule for every stall, and a seal at the bottom. The North traded before it built anything else.',
          'The Commission opens the Winter Market. Everyone gives a little; the market gives everyone a place to sell what they make best.'],
        tasks: [check("I've read the market charter")], deps: ['tw_close'] },
      { key: 'mk_help', x: 3, y: -2.5, title: 'Raise a Stall Frame', subtitle: 'Help the Winter Market', icon: 'winterbound:hearth_offering',
        description: ['The market takes timber, ironwork such as chains, lanterns and iron bars, festive treats and a few coins.',
          'Bring some to a Commission desk: hold it, right-click the desk, check the preview and confirm.'],
        tasks: [helped('winter_market', 'Help the Winter Market')], deps: ['mk_open'] },
      { key: 'mk_quartz', x: 3, y: 2.5, title: 'A Comparator for the Till', subtitle: 'Quartz from far away', icon: 'minecraft:comparator',
        description: ["Every trading stall has a trading core, and every core has a comparator in it. Comparators need Nether quartz.",
          'Bring some back from the expedition in &6An Age of Industry&r, buy quartz blocks from a master mason, or trade a friend for it. Make one comparator.'],
        tasks: [item('minecraft:comparator')], deps: ['mk_open'] },
      { key: 'mk_stall', x: 6, y: 2.5, title: 'Your First Stall', subtitle: 'A shelf that sells', icon: 'lightmanscurrency:shelf_oak',
        description: ['A trader shelf shows what you sell and takes payment while you are away. Make one, stock it with something useful and set a fair price.',
          '&bTrade&r covers pricing, restocking and better stalls.'],
        tasks: [tag('lightmanscurrency:trader', 'Any trader block')], deps: ['mk_quartz'] },
      { key: 'mk_build', x: 6, y: -2.5, title: 'A Covered Market', subtitle: 'Six stalls around a square', icon: 'minecraft:white_wool',
        description: ['Suggested plan: a square about 15 blocks across with six stalls around it, each under a wool awning, a lantern on every post and the bell in the middle.',
          'Leave a stall for every profession: cooks, builders, engineers, mages and hunters. ' + SELF],
        tasks: [check('Our town has a covered market with at least six stalls')], deps: ['mk_help'] },
      { key: 'mk_supplies', x: 9, y: -2.5, title: 'Market Stall Supplies', subtitle: 'For the whole town, once', icon: 'minecraft:chest',
        description: ['When the market is raised, the Commission releases timber, stone, awning cloth, lanterns, chains and garlands for the stalls.',
          'Put an empty chest against a Commission desk, open the desk and click &6Collect supplies&r. Anyone who helped can do it, or the host. It happens once for the whole town.'],
        tasks: [supplies('winter_market', 'The market supplies are collected')], deps: ['mk_build'] },
      { key: 'mk_purse', x: 9, y: 2.5, title: 'A Purse from the Market', subtitle: 'Your thanks for helping', icon: 'lightmanscurrency:wallet_leather',
        description: ['Everyone who gave at least 24 points to the market receives a stitched Market Purse and a few coins.',
          'If you arrived after the market was raised, help whatever the Commission is working on now and the purse is yours too. Gifts wait if your bags are full.'],
        tasks: [gift('winter_market', 'Receive the Market Purse', 'lightmanscurrency:wallet_leather')], deps: ['mk_help'] },
      { key: 'mk_close', size: 1.5, x: 12, y: 0, title: '&6The Market Bell Rings', subtitle: 'Trade is back', icon: 'minecraft:bell',
        description: ['The bell in the square rings for the first market day in a generation. Somebody sells soup. Somebody sells maps. Somebody sells a slightly lopsided chair, and someone buys it.',
          'Tobias was right: now there is a reason to run trains.'],
        tasks: [check('The market bell rings')], deps: ['mk_supplies', 'mk_purse', 'mk_stall'] }
    ],
    move: [{ id: C('3003'), x: 0, y: -4.5 }]
  },

  // ---- Act III.2 The Great Bakery -------------------------------------------------------------------------------
  {
    chapter: 'c_bakery.json',
    create: { range: 'bakerystory', group: 'start', order: 9, style: 2, title: '&6The Great Bakery', subtitle: "Act III, part two. Marta Brightloaf's recipe cards and ovens that never go cold.", icon: 'minecraft:bread' },
    quests: [
      { key: 'bk_open', size: 1.5, x: 0, y: 0, title: "&6Marta's Recipe Cards", subtitle: 'Act III, part two', icon: 'minecraft:paper',
        description: ["Tucked behind the old bakery oven is a tin of recipe cards in a firm hand: Marta Brightloaf, master baker. Every card says how much, how long and how hot. None of them says 'about'.",
          'The Great Bakery fed the whole North through the winter. The Commission opens it again.'],
        tasks: [check("I've read Marta's recipe cards")], deps: ['tw_close'],
        rewards: [book('Recipe Cards', 'M. Brightloaf', [
          'Card 1. Bread.\nThree wheat. Not two and a half. Bake it until it sounds hollow when you knock on it.',
          'Card 7. For a town.\nOne baker with one oven feeds four people. A town needs a mill for flour, a pot for stews and somebody else doing the washing up.',
          'Card 12. Gingerbread.\nGinger from the snow, sugar, flour. Make the men first; the stars are for when you have practised.\n- M.B.'])] },
      { key: 'bk_help', x: 3, y: -2.5, title: 'Flour for the Ovens', subtitle: 'Help the Great Bakery', icon: 'winterbound:hearth_offering',
        description: ['The bakery takes bread and baking, pantry goods (wheat, sugar, eggs, ginger, cocoa), kitchen equipment and feast dishes.',
          'Bring some to a Commission desk.'],
        tasks: [helped('great_bakery', 'Help the Great Bakery')], deps: ['bk_open'] },
      { key: 'bk_pot', x: 3, y: 0, title: 'A Pot for Stew', subtitle: 'Card 7', icon: 'farmersdelight:cooking_pot',
        description: ['A cooking pot over a fire or stove turns a pile of ingredients into several bowls at once. It is the first thing a town kitchen needs.',
          'Make one. &bFarming and Cooking&r has every recipe.'],
        tasks: [item('farmersdelight:cooking_pot')], deps: ['bk_open'] },
      { key: 'bk_mill', x: 3, y: 2.5, title: 'Stone That Grinds', subtitle: 'A millstone', icon: 'create:millstone',
        description: ["One baker cannot grind enough flour by hand. A Create millstone turned by a water wheel or a hand crank grinds wheat into flour on its own.",
          'Make a millstone. It is the first machine many towns build, and it needs nothing rarer than andesite alloy and stone.'],
        tasks: [item('create:millstone')], deps: ['bk_open'] },
      { key: 'bk_flour', x: 6, y: 2.5, title: 'A Sack of Flour', subtitle: 'Ground, not chopped', icon: 'create:wheat_flour',
        description: ['Put power to the millstone and feed it wheat. A water wheel next to running water is enough.',
          'Grind 32 flour. Flour makes dough, and dough makes the bakery go.'],
        tasks: [item('create:wheat_flour', 32)], deps: ['bk_mill'] },
      { key: 'bk_ginger', x: 6, y: 0, title: 'Card 12', subtitle: 'Gingerbread men', icon: 'snowyspirit:gingerbread_cookie',
        description: ['Wild ginger grows in snowy biomes. Gingerbread is the bakery\'s best seller in winter, and Marta was right: make the men before the stars.',
          'Bake 16 gingerbread cookies.'],
        tasks: [item('snowyspirit:gingerbread_cookie', 16)], deps: ['bk_pot'] },
      { key: 'bk_build', x: 6, y: -2.5, title: 'A Communal Bakery', subtitle: 'Ovens, a mill and a counter', icon: 'minecraft:bricks',
        description: ['Suggested plan: a brick building with two ovens or smokers, a millstone in a side room, a pantry with labelled chests and a serving counter at the front.',
          'Challenge: a production line where the mill feeds the counter without anyone carrying flour. ' + SELF],
        tasks: [check('Our town has a bakery with ovens, a mill and a counter')], deps: ['bk_help'] },
      { key: 'bk_supplies', x: 9, y: -2.5, title: 'Bakery Fittings and Flour', subtitle: 'For the whole town, once', icon: 'minecraft:chest',
        description: ['When the bakery opens, the Commission releases brick for the ovens, kitchen tools and a full larder for the first bake. Collect it at a Commission desk into an empty chest.'],
        tasks: [supplies('great_bakery', 'The bakery supplies are collected')], deps: ['bk_build'] },
      { key: 'bk_basket', x: 9, y: -5, title: 'The First Bake', subtitle: 'Your thanks for helping', icon: 'christmasfestivity:panettone',
        description: ["Everyone who gave at least 24 points to the bakery receives a basket: Marta's First Loaf, bread and gingerbread.",
          'Late arrivals earn it by helping the current project.'],
        tasks: [gift('great_bakery', 'Receive the basket of festive breads', 'christmasfestivity:panettone')], deps: ['bk_help'] },
      { key: 'bk_close', size: 1.5, x: 12, y: 0, title: '&6The Ovens Stay Lit', subtitle: 'Bread for the whole North', icon: 'minecraft:bread',
        description: ['The bakery smells of bread from dawn to dusk. Crews will need feeding when the railway starts, and now there is enough to feed them.'],
        tasks: [check('The bakery ovens are lit')], deps: ['bk_supplies', 'bk_basket', 'bk_ginger', 'bk_flour'] }
    ],
    move: [{ id: C('3005'), x: 0, y: -4.5 }]
  },

  // ---- Act III.3 An Age of Industry (the Nether expedition) -------------------------------------------------------
  {
    chapter: 'c_industry.json',
    create: { range: 'industry', group: 'start', order: 10, style: 2, title: '&6An Age of Industry', subtitle: "Act III, part three. Tobias's list, a journey below and the step into brass.", icon: 'create:brass_ingot' },
    quests: [
      { key: 'in_open', size: 1.5, x: 0, y: 0, title: "&6Tobias's List", subtitle: 'Act III, part three', icon: 'minecraft:paper',
        description: ['The railway needs machines: water wheels, shafts, presses and, for everything precise, brass. Brass needs heat no forge in the North can make. Tobias found it underground, through a portal of black glass.',
          'Not everyone has to go. Read the whole chapter: everything the Nether gives can also be traded from someone who went.'],
        tasks: [check("I've read Tobias's list")], deps: ['tw_close'] },
      { key: 'in_wheel', x: 3, y: -2.5, title: 'A Wheel in the Stream', subtitle: 'The first power', icon: 'create:water_wheel',
        description: ['A water wheel beside flowing water turns shafts. Everything in Create starts here.',
          'Place one where water flows past it. &bEngineering&r takes it much further.'],
        tasks: [adv('create:water_wheel')], deps: ['in_open'] },
      { key: 'in_press', x: 6, y: -2.5, title: 'Sheets for the Line', subtitle: 'A mechanical press', icon: 'create:mechanical_press',
        description: ['A press stamps iron ingots into sheets, and the line needs a great many of them.',
          'Make 16 iron sheets with a press.'],
        tasks: [item('create:iron_sheet', 16)], deps: ['in_wheel'] },
      { key: 'in_mixer', x: 15, y: -2.5, title: 'A Mixer and a Basin', subtitle: 'Stirring by machine', icon: 'create:mechanical_mixer',
        description: ['A mechanical mixer above a basin stirs whatever is in it. Cold, it makes dough and alloys of andesite; over a blaze burner, it makes brass.',
          'Make one mixer and one basin.'],
        tasks: [item('create:mechanical_mixer'), item('create:basin')], deps: ['in_press'] },
      { key: 'in_prep', x: 3, y: 0, title: 'Packing for the Underworld', subtitle: 'Before the portal', icon: 'minecraft:golden_boots',
        description: ['The Nether is hot, bright and dangerous. It is not cold, so leave the furs behind.',
          'Take a sword or bow, a shield, food, blocks to build with and one piece of gold armour, so the piglins leave you alone. Leave your bed at home: beds explode there.'],
        tasks: [tag('winterbound:armor/gold', 'Any piece of gold armour')], deps: ['in_open'] },
      { key: 'in_portal', x: 6, y: 0, title: 'A Door of Black Glass', subtitle: 'Obsidian and fire', icon: 'minecraft:obsidian',
        description: ['Obsidian forms where water meets still lava. Mine it with a diamond pickaxe, or pour water over a lava pool to build the frame in place with a bucket.',
          'A frame four wide and five tall, lit with flint and steel, opens the way. Build the portal near home but not inside it.'],
        tasks: [item('minecraft:obsidian', 10)], deps: ['in_prep'] },
      { key: 'in_visit', scope: 'optional', x: 9, y: -5, title: 'Through the Portal', subtitle: 'Visiting the Nether', icon: 'minecraft:netherrack',
        description: ['Step through. Mark the portal at once (a block tower or torches) so you can find it again; the way home is the way you came.',
          'Nobody has to go. If you do, go with a friend.'],
        tasks: [dim('minecraft:the_nether')], deps: ['in_portal'] },
      { key: 'in_fortress', scope: 'optional', x: 12, y: -5, title: 'The Dark Fortress', subtitle: 'Where the blazes live', icon: 'minecraft:nether_bricks',
        description: ['Nether fortresses are long bridges of dark brick. Blazes, wither skeletons and nether wart live there.',
          'Find one. You do not have to fight; just find it.'],
        tasks: [adv('minecraft:nether/find_fortress')], deps: ['in_visit'] },
      { key: 'in_brick', x: 9, y: 0, title: 'Brick from the Fortress', subtitle: 'Nether brick', icon: 'minecraft:nether_brick',
        description: ['Nether brick is the fortress stone. Mine the walls, or smelt netherrack into nether brick at home.',
          'Bring 8 nether brick. Whether you went or a friend traded them to you, they count the same.'],
        tasks: [item('minecraft:nether_brick', 8)], deps: ['in_portal'] },
      { key: 'in_soul', x: 9, y: 2.5, title: 'Sand That Holds Souls', subtitle: 'Soul sand or soul soil', icon: 'minecraft:soul_sand',
        description: ['Soul sand and soul soil cover the Nether valleys. Fire on them burns blue and cold.',
          'Bring 4 of either.'],
        tasks: [tag('minecraft:soul_fire_base_blocks', 'Soul sand or soul soil', 4)], deps: ['in_portal'] },
      { key: 'in_quartz', x: 12, y: 2.5, title: 'White Stone in Red Rock', subtitle: 'Nether quartz', icon: 'minecraft:quartz',
        description: ['Quartz ore glitters in netherrack. Quartz makes comparators for the market stalls and electron tubes for precise machines.',
          'Bring 16 quartz, or trade for it.'],
        tasks: [item('minecraft:quartz', 16)], deps: ['in_soul'] },
      { key: 'in_piglin', scope: 'optional', x: 6, y: 2.5, title: 'Gold for the Piglins', subtitle: 'A trade, not a fight', icon: 'minecraft:gold_ingot',
        description: ['Piglins love gold. Wear gold armour and drop a gold ingot near one: it inspects it and throws something back, sometimes quartz, obsidian or soul sand.',
          'Never hit one: the whole group joins in.'],
        tasks: [adv('minecraft:nether/distract_piglin')], deps: ['in_prep'] },
      { key: 'in_blaze', x: 12, y: 0, title: 'A Rod of Fire', subtitle: 'From a blaze', icon: 'minecraft:blaze_rod',
        description: ['Blazes guard the fortress. A snowball does real damage to them, which seems only fair. A shield and a bow do the rest.',
          'Bring one blaze rod, yours or a friend\'s.'],
        tasks: [item('minecraft:blaze_rod')], deps: ['in_brick'] },
      { key: 'in_home', x: 15, y: 2.5, title: 'Home Through the Snow', subtitle: 'Back by the same door', icon: 'minecraft:compass',
        description: ['Back through the portal, into the cold. Warm up before you go anywhere else; the Nether does not prepare you for snow.',
          'Tick it when you are home and warm, or when you have traded for everything instead of going.'],
        tasks: [check("I'm back home, or I traded instead of going")], deps: ['in_blaze', 'in_quartz'] },
      { key: 'in_burner', x: 15, y: 0, title: 'A Fire in a Cage', subtitle: 'A blaze burner', icon: 'create:blaze_burner',
        description: ['A blaze burner keeps a living fire in an iron cage. Make an empty burner from iron sheets and netherrack, then catch a blaze in it, or craft a lit one from a blaze rod.',
          'Under a basin, it heats the mixer hot enough for brass.'],
        tasks: [item('create:blaze_burner')], deps: ['in_blaze'] },
      { key: 'in_brass', x: 18, y: 0, title: 'The Step into Brass', subtitle: 'Copper and zinc, heated', icon: 'create:brass_ingot',
        description: ['A mechanical mixer over a basin on a lit blaze burner mixes crushed copper and zinc into brass.',
          'Make 8 brass ingots. Brass opens precise machines, trains and everything Tobias needs.'],
        tasks: [item('create:brass_ingot', 8)], deps: ['in_burner', 'in_mixer'] },
      { key: 'in_precision', x: 21, y: 0, title: 'The First Precision Mechanism', subtitle: 'Gold, cogs and a steady hand', icon: 'create:precision_mechanism',
        description: ['A precision mechanism is built step by step on a sequenced assembly line: a gold sheet, cogwheels, large cogwheels and iron nuggets, in order.',
          'Make one. Tobias calls it "the first thing worth putting in a train".'],
        tasks: [item('create:precision_mechanism')], deps: ['in_brass'] },
      { key: 'in_close', size: 1.5, x: 24, y: 0, title: '&6A Working Production Line', subtitle: 'Machines for the line', icon: 'create:cogwheel',
        description: ['Wheels turn, presses stamp and brass comes out of the mixer. The town makes things nobody could make by hand.',
          "Tobias's second letter is waiting at the Commission: the track can be laid."],
        tasks: [check('Our town has a working production line')], deps: ['in_precision', 'in_home'],
        rewards: [book('Second Letter from the Line', 'T. Fenn', [
          'Brass! I can hear the mixers from here (I cannot; I am being poetic).\n\nNow the line itself:\n1. Track. Iron and andesite, more than you think.\n2. A station at each end.\n3. A train: bogeys, casing, controls.',
          '4. A schedule, so it runs without you.\n5. Something to eat on the way.\n\nThe old station clock still hangs over the platform. If it starts again, so does the North.\n- T.F.'])] }
    ],
    move: [{ id: HEARTH_QUEST, x: 12, y: 5, title: 'A Hearth for the Hall', subtitle: 'Warmth for a big building', deps: ['in_brick', 'in_soul'],
      description: ['A boiler heats a house. A hall full of people needs a hearth: it heats and cools a whole sealed building, and it needs nether brick and soul sand to build.',
        'Craft a hearth, give it fuel, and put it in your hall or the biggest building you have.'] }]
  },

  // ---- Act III.4 The Northern Railway --------------------------------------------------------------------------
  {
    chapter: 'c_railway.json',
    create: { range: 'railwaystory', group: 'start', order: 11, style: 2, title: '&6The Forgotten Railway', subtitle: 'Act III, part four. Track, a station, a train and the clock that starts again.', icon: 'create:track' },
    quests: [
      { key: 'rw_open', size: 1.5, x: 0, y: 0, title: '&6The Line Under the Snow', subtitle: 'Act III, part four', icon: 'create:track',
        description: ['Under a snowdrift south of town, a buried platform. Under the platform, rails, rusted but straight. The line was never destroyed; it was snowed in.',
          'The Commission opens the Northern Railway once the market and bakery are done. Engineers prepare rails, builders stations, cooks feed crews and mages ward the line.'],
        tasks: [check("I've found the old line")], deps: ['in_close'] },
      { key: 'rw_help', x: 3, y: -2.5, title: 'Sleepers and Spikes', subtitle: 'Help the Railway', icon: 'winterbound:hearth_offering',
        description: ['The railway takes rails and railway parts, station building materials, food for the crews, lights, magic wards and a few coins.',
          'Bring some to a Commission desk.'],
        tasks: [helped('northern_railway', 'Help the Northern Railway')], deps: ['rw_open'] },
      { key: 'rw_track', x: 3, y: 0, title: 'Laying Track', subtitle: 'Sixty-four rails', icon: 'create:track',
        description: ['Train track is made from iron nuggets and andesite alloy on a sequenced assembly line, or by hand at a lower rate.',
          'Make 64 track and lay a stretch between two points that matter.'],
        tasks: [item('create:track', 64)], deps: ['rw_open'] },
      { key: 'rw_station', x: 6, y: 0, title: 'A Station at Each End', subtitle: 'Where trains stop', icon: 'create:track_station',
        description: ['A station block placed on the track is where a train is assembled and where a schedule sends it.',
          'Make two: one at each end of your line.'],
        tasks: [item('create:track_station', 2)], deps: ['rw_track'] },
      { key: 'rw_build', x: 6, y: -2.5, title: 'A Proper Station', subtitle: 'Platform, canopy and clock', icon: 'minecraft:clock',
        description: ['Suggested plan: a platform two blocks above the rails, a canopy on posts, a ticket hall with benches and the clock over the door.',
          'Challenge: a second station on the same line. ' + SELF],
        tasks: [check('Our town has a station with a platform, a canopy and a clock')], deps: ['rw_help'] },
      { key: 'rw_supplies', x: 9, y: -2.5, title: 'Station and Line Supplies', subtitle: 'For the whole town, once', icon: 'minecraft:chest',
        description: ['When the railway is connected, the Commission releases track, girders, casing and signals from the old depot: enough for a second line. Collect them at a desk into an empty chest.'],
        tasks: [supplies('northern_railway', 'The railway supplies are collected')], deps: ['rw_build'] },
      { key: 'rw_watch', x: 9, y: -5, title: "A Conductor's Watch", subtitle: 'Your thanks for helping', icon: 'minecraft:clock',
        description: ["Everyone who gave at least 24 points to the railway receives a named pocket watch. The trains run on time again."],
        tasks: [gift('northern_railway', "Receive the Conductor's Pocket Watch", 'minecraft:clock')], deps: ['rw_help'] },
      { key: 'rw_close', size: 1.5, x: 15, y: 0, title: '&6The Clock Starts Again', subtitle: 'The first train runs', icon: 'minecraft:clock',
        description: ["The first train pulls out of the station, and over the platform the old clock gives a cough and starts ticking. It was a gift to the town from the astronomer Corwin Hale. Nobody has said his name in years.",
          'In the clock case is a note in his writing, and a key to the Observatory on the hill.'],
        tasks: [check('The first train has run')], deps: ['rw_supplies', 'rw_watch', C('3008')],
        rewards: [book('A Note in the Clock', 'C. Hale', [
          'For the station, so the trains keep time with the sky.\n\nIf you are reading this, the clock has stopped and someone has opened it. Wind it, please.',
          'And if the winter has not ended yet, come up to the Observatory. I have been watching something, and I would rather not be the only one who knows.\n- Corwin Hale'])] }
    ],
    move: [
      { id: C('3006'), x: 0, y: -4.5 },
      { id: C('3007'), x: 9, y: 0, deps: ['rw_station'] },
      { id: C('3008'), x: 12, y: 0, deps: [C('3007')] }
    ]
  },

  // ---- Act IV.1 The Silent Observatory ---------------------------------------------------------------------------
  {
    chapter: 'c_observatory.json',
    create: { range: 'observatorystory', group: 'start', order: 12, style: 2, title: '&6The Silent Observatory', subtitle: "Act IV, part one. Corwin Hale's journal, the Star Lens and the first surveys.", icon: 'minecraft:spyglass' },
    quests: [
      { key: 'ob_open', size: 1.5, x: 0, y: 0, title: "&6Corwin's Journal", subtitle: 'Act IV, part one', icon: 'minecraft:writable_book',
        description: ["The Observatory key opens a cold tower on the hill. On the desk is Corwin Hale's observing journal. The last entries are short, and the handwriting is not steady.",
          'He saw the Northern Star break, and he tracked where its pieces fell. The Commission opens the Observatory.'],
        tasks: [check("I've read Corwin's journal")], deps: ['rw_close'],
        rewards: [book('Observing Journal', 'C. Hale', [
          'Midwinter. The Star is brighter tonight than I have ever recorded. The whole town is out in the square for the festival.',
          'Later. It cracked. I watched it crack. Pieces fell in every direction: some north into the mountains, some into places I do not have names for.',
          'Something moved in the dark around it before it broke. I do not know what. I will keep watching.\n\nNo one else is watching.'])] },
      { key: 'ob_supplies', x: 9, y: -4.5, title: 'Observatory Instruments and Stone', subtitle: 'For the whole town, once', icon: 'minecraft:chest',
        description: ["When the Observatory is built, the Commission releases glass, copper, calcite and Corwin's spare books and charts. Collect them at a desk into an empty chest."],
        tasks: [supplies('northern_observatory', 'The observatory supplies are collected')], deps: [C('3012')] },
      { key: 'ob_spyglass', x: 9, y: 2.5, title: "Corwin's Spyglass", subtitle: 'Your thanks for helping', icon: 'minecraft:spyglass',
        description: ['Everyone who gave at least 24 points to the Observatory receives a polished, named spyglass.'],
        tasks: [gift('northern_observatory', "Receive Corwin's Spyglass", 'minecraft:spyglass')], deps: [C('300F')] },
      { key: 'ob_close', size: 1.5, x: 12, y: 0, title: '&6Where the Shards Fell', subtitle: 'The sky remembers', icon: 'winterbound:star_lens',
        description: ['With the lens ground and the sky charted, the Observatory shows what Corwin saw: faint trails across the sky, each ending somewhere far away. Beyond the mountains. In other worlds.',
          'Someone has to go and look.'],
        tasks: [check('I know where the shards fell')], deps: ['ob_supplies', 'ob_spyglass', C('300D')] }
    ],
    move: [
      { id: C('3009'), x: 0, y: -4.5 },
      { id: C('300C'), x: 3, y: 2.5, deps: ['ob_open'] },
      { id: C('300D'), x: 6, y: 2.5, deps: [C('300C')] },
      { id: C('300E'), x: 6, y: 5 },
      { id: C('300F'), x: 3, y: -2.5, deps: ['ob_open'] },
      { id: C('3012'), x: 6, y: -2.5, deps: [C('300F')] }
    ]
  },

  // ---- Act IV.2 Beyond the Mountains ---------------------------------------------------------------------------
  {
    chapter: 'c_mountains.json',
    create: { range: 'mountains', group: 'start', order: 13, style: 2, title: '&6Beyond the Mountains', subtitle: 'Act IV, part two. Kit, a way home and the first distant lands.', icon: 'sophisticatedbackpacks:backpack' },
    quests: [
      { key: 'mt_open', size: 1.5, x: 0, y: 0, title: '&6The Far Trails', subtitle: 'Act IV, part two', icon: 'minecraft:spyglass',
        description: ['The trails in the sky end far from home. Getting there and back takes planning: food, warmth, a way to carry finds and a way home.',
          'Go in pairs or groups. Nobody is meant to do this alone.'],
        tasks: [check("I'm ready to plan an expedition")], deps: ['ob_close'] },
      { key: 'mt_pack', x: 3, y: -2.5, title: 'A Pack for the Road', subtitle: 'A backpack', icon: 'sophisticatedbackpacks:backpack',
        description: ['A backpack carries a chest\'s worth on your back. Upgrades add feeding, magnets and more.', 'Make one.'],
        tasks: [item('sophisticatedbackpacks:backpack')], deps: ['mt_open'] },
      { key: 'mt_food', x: 3, y: 0, title: 'Food That Travels', subtitle: 'Rations for the road', icon: 'winterbound:railway_ration',
        description: ['Railway crew rations keep for a long walk. Make 8, or any hot meals you prefer, and keep them in the pack.'],
        tasks: [item('winterbound:railway_ration', 8)], deps: ['mt_open'] },
      { key: 'mt_warm', x: 3, y: 2.5, title: 'Fur for the Pass', subtitle: 'Insulated clothing', icon: 'cold_sweat:goat_fur_chestplate',
        description: ['Mountain passes are colder than town. Goat fur clothing from the sewing table keeps you warm where a boiler cannot reach.',
          'Make any one piece.'],
        tasks: [tag('winterbound:armor/fur', 'Any piece of goat fur clothing')], deps: ['mt_open'] },
      { key: 'mt_waystone', x: 6, y: -2.5, title: 'A Way Home', subtitle: 'Waystones', icon: 'waystones:waystone',
        description: ['A waystone remembers where it stands. Activate one at home and carry a warp scroll or stone, and the walk back is one step.',
          'Make one waystone and place it in town.'],
        tasks: [item('waystones:waystone')], deps: ['mt_pack'] },
      { key: 'mt_compass', x: 6, y: 2.5, title: 'Finding Strange Places', subtitle: "An explorer's compass", icon: 'explorerscompass:explorerscompass',
        description: ["An explorer's compass points to the nearest structure you choose. A nature's compass finds biomes.", 'Make an explorer\'s compass.'],
        tasks: [item('explorerscompass:explorerscompass')], deps: ['mt_warm'] },
      { key: 'mt_far', x: 9, y: 0, title: 'Over the Ridge', subtitle: 'Five far landscapes', icon: 'minecraft:filled_map',
        description: ['The trails cross the high country. Visit snowy slopes, a grove, jagged peaks, a frozen river and a snowy beach: each counts when you stand in it.',
          'A nature\'s compass finds any biome by name.'],
        tasks: ['minecraft:snowy_slopes', 'minecraft:grove', 'minecraft:jagged_peaks', 'minecraft:frozen_river', 'minecraft:snowy_beach'].map(biome => ({ type: 'biome', biome })),
        deps: ['mt_food', 'mt_waystone', 'mt_compass'] },
      { key: 'mt_close', size: 1.5, x: 12, y: 0, title: '&6The First Shard Home', subtitle: 'Proof the Star was real', icon: 'winterbound:star_shard',
        description: ['Somewhere beyond the ridge, half buried in snow, something glows faintly. It is warm to the touch.',
          'The Observatory confirms it: a piece of the Northern Star. There are more. &aExpeditions&r covers the other worlds.'],
        tasks: [check('I know how to travel far and come home')], deps: ['mt_far'] }
    ]
  },

  // ---- Act IV.3 Shards of the Fallen Star ------------------------------------------------------------------------
  {
    chapter: 'c_shards.json',
    create: { range: 'shards', group: 'start', order: 14, style: 2, title: '&6Shards of the Fallen Star', subtitle: 'Act IV, part three. Twelve shards, found by deeds of every kind.', icon: 'winterbound:star_shard' },
    quests: [
      { key: 'sh_open', size: 1.5, x: 0, y: 0, title: '&6A Shard for Every Deed', subtitle: 'Act IV, part three', icon: 'winterbound:star_shard',
        description: ["Corwin's notes say the shards answer to remarkable deeds, not to digging. A long train journey, a master chef's table, a survey of the whole sky, a guardian beaten in another world: each brings one home.",
          'More than half of the deeds need no fighting. Twelve shards are needed for a group of five to seven.'],
        tasks: [check("I've read how the shards come back")], deps: ['mt_close'] },
      { key: 'sh_twilight', scope: 'optional', x: 3, y: -2.5, title: 'Into the Twilight', subtitle: 'Where shards fell in the dark', icon: 'twilightforest:twilight_portal_miniature_structure',
        description: ['A pool of water ringed with flowers, with a diamond thrown in, opens a portal to the Twilight Forest. Several shards fell there.',
          '&aThe Twilight Forest&r chapter takes it from here.'],
        tasks: [dim('twilightforest:twilight_forest')], deps: ['sh_open'] },
      { key: 'sh_skies', scope: 'optional', x: 3, y: 2.5, title: 'Into the Skylands', subtitle: 'Where shards fell in the light', icon: 'blue_skies:zeal_lighter',
        description: ['Above the clouds lie two more lands, one always day and one always night. The Observatory traced shards to both.',
          '&aThe Skylands&r chapter takes it from here.'],
        tasks: [adv('blue_skies:thinking_with_portals')], deps: ['sh_open'] },
      { key: 'sh_calm', x: 3, y: 0, title: 'A Shard Without a Sword', subtitle: 'A peaceful deed', icon: 'winterbound:star_chart',
        description: ['Most shards come back from peaceful deeds: surveying the sky, a long train ride, a master chef\'s table, gifts for the whole village, shepherding.',
          'The shard list (&f/winterbound fragments&r, or ask the host) shows which deeds are done and which remain. Pick one that suits you.'],
        tasks: [check("I've chosen a peaceful deed to chase")], deps: ['sh_open'] },
      { key: 'sh_close', size: 1.5, x: 9, y: 0, title: "&6Corwin's Last Entry", subtitle: 'Twelve shards and a warning', icon: 'minecraft:writable_book',
        description: ['With the shards together, the last page of the journal finally makes sense: the Star broke on the Longest Night, and that night comes round again.',
          'Something in the dark wants it to stay broken. The Winter Guard has to be ready.'],
        tasks: [check("I've read Corwin's last entry")], deps: ['sh_calm'],
        rewards: [book('Observing Journal, last entry', 'C. Hale', [
          'I have worked it out. The Star broke on the longest night of the year, and the longest night comes every year.',
          'Most years nothing happens. Some years the dark comes back to finish the job. Its herald walks ahead of it in frost.',
          'If you are gathering the pieces, it will notice. Build a ward. Hold it until dawn. Do not do it alone.\n- C.H.'])] }
    ],
    move: [
      { id: C('300B'), x: 0, y: -4.5 },
      { id: C('3011'), x: 6, y: -2.5, deps: ['sh_calm'] }
    ]
  },

  // ---- Act IV.4 Preparing the Winter Guard ------------------------------------------------------------------------
  {
    chapter: 'c_guard.json',
    create: { range: 'guardstory', group: 'start', order: 15, style: 2, title: '&6Preparing the Winter Guard', subtitle: 'Act IV, part four. Arms, healing, warmth and food for the Longest Night.', icon: 'minecraft:shield' },
    quests: [
      { key: 'gd_open', size: 1.5, x: 0, y: 0, title: '&6The Guard Musters', subtitle: 'Act IV, part four', icon: 'minecraft:bell',
        description: ['The Observatory has seen the Longest Night coming. The town will not wait to be attacked: it will choose its ground, build a ward and hold it.',
          'Nobody has to fight. A cook\'s rations, a tailor\'s furs and a mage\'s healing count as much as a smith\'s blades.'],
        tasks: [check("I've joined the Winter Guard")], deps: ['ob_close'] },
      { key: 'gd_iron', x: 3, y: 0, title: 'Iron on Your Back', subtitle: 'Any piece of iron armour', icon: 'minecraft:iron_chestplate',
        description: ['Any single piece of iron armour is a start. A full set is better, and a fur lining keeps you warm in it.'],
        tasks: [tag('winterbound:armor/iron', 'Any piece of iron armour')], deps: ['gd_open'] },
      { key: 'gd_heal', x: 3, y: 2.5, title: 'Something to Heal With', subtitle: 'Golden carrots', icon: 'minecraft:golden_carrot',
        description: ['Golden carrots heal well and keep long. Make 8 for the guard post, or bring potions if you brew.'],
        tasks: [item('minecraft:golden_carrot', 8)], deps: ['gd_iron'] },
      { key: 'gd_diamond', scope: 'optional', x: 6, y: 0, title: 'Diamond for the Front Line', subtitle: 'Any piece of diamond armour', icon: 'minecraft:diamond_chestplate',
        description: ['Fighters on the walls want diamond. Any single piece counts; &bArms and Armour&r covers steel and knightmetal too.'],
        tasks: [tag('winterbound:armor/diamond', 'Any piece of diamond armour')], deps: ['gd_iron'] },
      { key: 'gd_arrows', x: 6, y: 2.5, title: 'A Quiver for the Walls', subtitle: 'Arrows or a crossbow', icon: 'minecraft:arrow',
        description: ['Ranged defence keeps monsters off the walls. Make 64 arrows; fletchers sell them too.'],
        tasks: [item('minecraft:arrow', 64)], deps: ['gd_heal'] },
      { key: 'gd_supplies', x: 9, y: -2.5, title: 'Fortification and Field Supplies', subtitle: 'For the whole town, once', icon: 'minecraft:chest',
        description: ['When the Guard is ready, the Commission releases stone, walls, iron bars, arrows and field rations for the fort around the Star Ward. Collect them at a desk into an empty chest.'],
        tasks: [supplies('winter_guard', 'The guard supplies are collected')], deps: [C('3010')] },
      { key: 'gd_hood', x: 9, y: 2.5, title: 'A Winter Guard Hood', subtitle: 'Your thanks for helping', icon: 'cold_sweat:goat_fur_helmet',
        description: ['Everyone who gave at least 24 points to the Guard receives a fur hood and a few golden carrots.'],
        tasks: [gift('winter_guard', 'Receive the Winter Guard Hood', 'cold_sweat:goat_fur_helmet')], deps: ['gd_arrows'] },
      { key: 'gd_close', size: 1.5, x: 12, y: 0, title: '&6Ready for the Night', subtitle: 'The Guard stands ready', icon: 'minecraft:shield',
        description: ['Armour on, quivers full, food packed, the wall stone stacked. The Guard is ready. The night is coming.'],
        tasks: [check('I am ready for the Longest Night')], deps: ['gd_supplies', 'gd_hood'] }
    ],
    move: [
      { id: C('300A'), x: 0, y: -4.5 },
      { id: C('3010'), x: 3, y: -2.5, deps: ['gd_open'] }
    ]
  },

  // ---- Act V.1 The Coming Storm ---------------------------------------------------------------------------------
  {
    chapter: 'v_storm.json',
    create: { range: 'storm', group: 'start', order: 16, style: 2, title: '&6The Coming Storm', subtitle: 'Act V, part one. Omens, the Star Ward and the place you choose to stand.', icon: 'winterbound:star_ward' },
    quests: [
      { key: 'st_omen', size: 1.5, x: 0, y: 0, title: '&6Omens', subtitle: 'Act V begins', icon: 'minecraft:snowball',
        description: ['Frost forms on the inside of windows. Animals refuse to go out after dark. Once, at the edge of the light, something tall stands and watches the town, and is gone.',
          "The Frost Herald. Corwin was right."],
        tasks: [check("I've seen the omens")], deps: ['sh_close', 'gd_close'] },
      { key: 'st_place', x: 6, y: -2.5, title: 'Ground of Our Choosing', subtitle: 'Away from every home', icon: 'minecraft:grass_block',
        description: ['The ward makes an arena 48 blocks across in every direction. Pick open ground away from homes, with room for walls, and near enough to walk to.',
          'Talk it over with everyone before you place it. Tick it when you have agreed on the spot.'],
        tasks: [check('We have agreed where the Star Ward will stand')], deps: [N('0002')] }
    ],
    move: [
      { id: N('0001'), x: 3, y: 0, deps: ['st_omen'] },
      { id: N('0002'), x: 6, y: 0, deps: [N('0001')] },
      { id: N('000F'), x: 3, y: 2.5, deps: [N('0001')] },
      { id: N('0017'), x: 6, y: 2.5, deps: [N('000F')] },
      { id: N('0003'), x: 9, y: 0, size: 1.5, deps: ['st_place'] }
    ]
  },

  // ---- Act V.2 A Fortress in the Snow ---------------------------------------------------------------------------
  {
    chapter: 'v_fortress.json',
    create: { range: 'fortress', group: 'start', order: 17, style: 2, title: '&6A Fortress in the Snow', subtitle: 'Act V, part two. Walls, a gate, towers and the one rule about paths.', icon: 'minecraft:stone_brick_wall' },
    quests: [
      { key: 'fo_open', size: 1.5, x: 0, y: 0, title: '&6Walls Around the Ward', subtitle: 'Act V, part two', icon: 'minecraft:stone_bricks',
        description: ['Monsters arrive at up to eight points on the edge of the arena and walk to the ward. Everything inside the arena is yours to fortify: walls, ditches, towers.',
          'Build before the night, or between waves. Nothing outside the arena is ever touched.'],
        tasks: [check("I know what we can build in the arena")], deps: [N('0003')] },
      { key: 'fo_path', x: 3, y: -2.5, title: 'The One Rule', subtitle: 'Always a way in', icon: 'minecraft:oak_door',
        description: ['Monsters must always have at least one walkable path to the ward: one block wide and two tall. A gate counts if it is open. The night will not start, and a wave will pause, without one.',
          'Make the path long, narrow and covered by towers. That is what walls are for.'],
        tasks: [check('Our fort leaves one walkable path to the ward')], deps: ['fo_open'] },
      { key: 'fo_stone', x: 3, y: 0, title: 'Stone That Holds', subtitle: 'Walls by difficulty', icon: 'minecraft:stone_brick_wall',
        description: ['On Standard, monsters break wood, glass and dirt. On Hard they break stone. On Nightmare and Legendary, anything an iron pickaxe can.',
          'Stone bricks are a good start: bring 128.'],
        tasks: [item('minecraft:stone_bricks', 128)], deps: ['fo_open'] },
      { key: 'fo_gate', x: 3, y: 2.5, title: 'A Gate', subtitle: 'One way in', icon: 'minecraft:iron_door',
        description: ['A gatehouse over the path lets defenders fight from above. Iron doors cannot be opened by monsters, but the path needs to be open: use the gate for yourselves, not to block the wave.',
          SELF],
        tasks: [check('Our fort has a gatehouse over the path')], deps: ['fo_open'] },
      { key: 'fo_towers', x: 6, y: 0, title: 'Towers at the Corners', subtitle: 'Height wins', icon: 'minecraft:ladder',
        description: ['Archers and gunners on towers reach monsters before they reach the walls. Spiders climb, so give the towers overhangs.',
          SELF],
        tasks: [check('Our fort has towers where we can shoot from')], deps: ['fo_stone', 'fo_path', 'fo_gate'] },
      { key: 'fo_lights', x: 9, y: -2.5, title: 'Light the Arena', subtitle: 'No dark corners', icon: 'minecraft:lantern',
        description: ['Light does not stop the night\'s waves, but it shows you where they are. Lanterns on every wall section.',
          'Bring 16 lanterns.'],
        tasks: [item('minecraft:lantern', 16)], deps: ['fo_towers'] },
      { key: 'fo_close', size: 1.5, x: 12, y: 0, title: '&6A Fortress in the Snow', subtitle: 'Walls, gate and towers', icon: 'minecraft:stone_brick_wall',
        description: ['The ward stands inside walls the whole town built. Now the stations.'],
        tasks: [check('Our fort is ready for the stations')], deps: ['fo_lights'] }
    ]
  },

  // ---- Act V.3 The Final Preparations ---------------------------------------------------------------------------
  {
    chapter: 'v_preparations.json',
    create: { range: 'preparations', group: 'start', order: 18, style: 2, title: '&6The Final Preparations', subtitle: 'Act V, part three. Five stations, five roles and a difficulty.', icon: 'minecraft:crafting_table' },
    quests: [
      { key: 'pr_open', size: 1.5, x: 0, y: 0, title: '&6Five Stations', subtitle: 'Act V, part three', icon: 'winterbound:star_ward',
        description: ['Inside the fort, five stations: an infirmary, a workshop, a mess hall, the ward lanterns and the walls themselves. Each gives the night a different job.',
          'Fighters defend. Healers heal, engineers repair, cooks feed and lantern bearers relight the ward lanterns. Every role counts towards victory.'],
        tasks: [check("I know what the stations do")], deps: ['fo_close'] },
      { key: 'pr_close', size: 1.5, x: 15, y: 0, title: '&6Everyone at Their Post', subtitle: 'The night can begin', icon: 'minecraft:bell',
        description: ['Every station built, every role covered, a difficulty agreed. When everyone is ready, the host begins the night at the ward.'],
        tasks: [check('We are ready to begin the Longest Night')], deps: [N('0004')] }
    ],
    move: [
      { id: N('0004'), x: 12, y: 2.5, deps: [N('0009')] },
      { id: N('0006'), x: 3, y: 0, deps: ['pr_open'] },
      { id: N('0007'), x: 6, y: 0, deps: [N('0006')] },
      { id: N('0008'), x: 9, y: 0, deps: [N('0007')] },
      { id: N('0009'), x: 12, y: 0, deps: [N('0008')] },
      { id: N('000A'), x: 0, y: -2.5, deps: ['pr_open'] },
      { id: N('000B'), x: 3, y: -2.5, deps: [N('0006')] },
      { id: N('000C'), x: 6, y: -2.5, deps: [N('0007')] },
      { id: N('000D'), x: 9, y: -2.5, deps: [N('0008')] },
      { id: N('000E'), x: 12, y: -2.5, deps: [N('0009')] }
    ]
  },

  // ---- Act V.4 The Longest Night (the existing chapter keeps the night itself) ----------------------------------
  {
    chapter: 'v_longest_night.json',
    quests: [
      { key: 'ln_dawn_story', size: 1.5, x: 18, y: 0, title: '&6The Sun Comes Up', subtitle: 'The winter remains', icon: 'minecraft:sunflower',
        description: ['Dawn. The Herald is gone, the ward still burns and everyone is still standing. The winter has not ended; it will not end tonight. But the dark lost.',
          'In the morning, someone finds a path through the snow north of town that was not there yesterday. It leads to a workshop.'],
        tasks: [check('We held the ward until dawn')], deps: [N('0012')] }
    ],
    move: [
      { id: N('0005'), x: 0, y: -2.5 },
      { id: N('0010'), x: 3, y: 0, deps: ['pr_close'] },
      { id: N('0011'), x: 6, y: 0 },
      { id: N('0012'), x: 9, y: 0 },
      { id: N('0013'), x: 12, y: 2.5 },
      { id: N('0014'), x: 12, y: -2.5 },
      { id: N('0015'), x: 15, y: 2.5 },
      { id: N('0016'), x: 15, y: -2.5 },
      { id: N('0018'), x: 12, y: -5 },
      { id: N('0019'), x: 15, y: -5 }
    ]
  },

  // ---- Act VI.1 The Forgotten Workshop (the existing Christmas Reborn chapter) -----------------------------------
  {
    chapter: 'w_christmas_reborn.json',
    quests: [
      { key: 'wk_close', size: 1.5, x: 12, y: 0, title: '&6The Workshop Hums', subtitle: 'Benches warm again', icon: 'winterbound:workshop_plaque',
        description: ['Saws whirr, springs coil, paper rustles. Santa walks the benches with a mug of cocoa, checking every toy, and says it is the best work this workshop has done in a long time.',
          'Then he asks who the toys are for. All of them, it turns out: every villager and every settler in the North.'],
        tasks: [check('The workshop is working again')], deps: [R('000C'), R('000B')] }
    ],
    move: [
      { id: R('0001'), x: 0, y: -2.5 },
      { id: R('0005'), x: 0, y: 2.5, size: 1.5, deps: ['ln_dawn_story'] },
      { id: R('0006'), x: 3, y: 2.5 },
      { id: R('000A'), x: 6, y: 2.5 },
      { id: R('000B'), x: 9, y: 2.5 },
      { id: R('0007'), x: 3, y: 5 },
      { id: R('0008'), x: 6, y: 5, deps: [R('0005')] },
      { id: R('0009'), x: 9, y: 5 },
      { id: R('000C'), x: 12, y: 5 }
    ]
  },

  // ---- Act VI.2 Gifts for the North ----------------------------------------------------------------------------
  {
    chapter: 'w_gifts.json',
    create: { range: 'giftsstory', group: 'start', order: 21, style: 2, title: '&6Gifts for the North', subtitle: 'Act VI, part two. A present for every villager and every settler.', icon: 'winterbound:wrapped_gift' },
    quests: [
      { key: 'gf_open', size: 1.5, x: 0, y: 0, title: "&6Santa's List", subtitle: 'Act VI, part two', icon: 'minecraft:paper',
        description: ["Santa's list is not who has been good. It is everyone: every villager in every town, every settler who came north. The workshop makes the toys; the town delivers them.",
          'Every kind of gift counts: toys, hampers, food, a well-made chair.'],
        tasks: [check("I've seen Santa's list")], deps: ['wk_close'] },
      { key: 'gf_wrap', x: 3, y: 0, title: 'Wrapping Day', subtitle: 'Eight wrapped gifts', icon: 'winterbound:wrapped_gift',
        description: ['A toy, wrapping paper and a ribbon make a wrapped gift. Make 8, by hand or on a mechanical crafter.'],
        tasks: [item('winterbound:wrapped_gift', 8)], deps: ['gf_open'] },
      { key: 'gf_settlers', x: 6, y: -2.5, title: 'For Every Settler', subtitle: 'Five gifts given', icon: 'christmasfestivity:christmas_present_red',
        description: ['Give wrapped gifts to five people: other settlers or villagers. Each gift counts once it changes hands.'],
        tasks: [custom('winterbound_gifts_5', 'Give five wrapped gifts', 'winterbound:wrapped_gift')], deps: ['gf_wrap'] },
      { key: 'gf_hampers', x: 6, y: 2.5, title: 'A Hamper for the Old Couple', subtitle: 'Food, packed for sharing', icon: 'winterbound:gift_hamper',
        description: ['Not everyone wants a toy. A hamper of festive food is a gift for a household. Make two.'],
        tasks: [item('winterbound:gift_hamper', 2)], deps: ['gf_wrap'] },
      { key: 'gf_sled', scope: 'optional', x: 9, y: 2.5, title: 'Deliveries by Sled', subtitle: 'The fast way downhill', icon: 'snowyspirit:sled_spruce',
        description: ['A sled pulled by a wolf, a goat or gravity makes the rounds faster and much more fun. Ride one quickly down a slope.'],
        tasks: [adv('snowyspirit:adventure/ride_sled_fast')], deps: ['gf_hampers'] },
      { key: 'gf_village', x: 9, y: -2.5, title: 'The Whole Village', subtitle: 'Ten gifts given', icon: 'minecraft:bell',
        description: ['Ten gifts given, to ten different hands. The village notices: doors decorated, children with toys in the snow.'],
        tasks: [custom('winterbound_gifts_10', 'Give ten wrapped gifts', 'winterbound:wrapped_gift')], deps: ['gf_settlers'] },
      { key: 'gf_close', size: 1.5, x: 12, y: 0, title: '&6Every Door Knocked', subtitle: 'The list is done', icon: 'winterbound:wrapped_gift',
        description: ['Santa reads the list one last time, ticks the last name, and says the festival can begin.',
          'Ask any villager in town: they will tell you about their present.'],
        tasks: [check('Every name on our list has a gift')], deps: ['gf_village', 'gf_hampers'] }
    ]
  },

  // ---- Act VI.3 The Christmas Festival ---------------------------------------------------------------------------
  {
    chapter: 'w_festival.json',
    create: { range: 'festivalstory', group: 'start', order: 22, style: 2, title: '&6The Christmas Festival', subtitle: 'Act VI, part three. The square, the feast, the music and the lights.', icon: 'christmasfestivity:christmas_tree' },
    quests: [
      { key: 'fe_open', size: 1.5, x: 0, y: 0, title: '&6The Festival Returns', subtitle: 'Act VI, part three', icon: 'christmasfestivity:christmas_tree',
        description: ['The old midwinter festival had a name, Santa says, before the winter took it: Christmas. The Commission opens the festival preparations.',
          'The square is yours to build. Supplies prepare the festival; the town makes it.'],
        tasks: [check("I'm ready to prepare the festival")], deps: ['gf_close'] },
      { key: 'fe_gifts', x: 15, y: 2.5, title: 'An Ornament Set', subtitle: 'Your thanks for helping', icon: 'winterbound:festive_ornament',
        description: ['Everyone who gave at least 24 points to the festival receives a set of festival ornaments and gingerbread.'],
        tasks: [gift('christmas_festival', 'Receive the ornament set', 'winterbound:festive_ornament')], deps: [R('0013')] },
      { key: 'fe_supplies', x: 18, y: 2.5, title: 'Festival Square Decorations', subtitle: 'For the whole town, once', icon: 'minecraft:chest',
        description: ['When preparations are complete, the Commission releases trees, lights, garlands, music and a feast. Collect them at a desk into an empty chest and dress the square.'],
        tasks: [supplies('christmas_festival', 'The festival supplies are collected')], deps: ['fe_gifts'] }
    ],
    move: [
      { id: R('0002'), x: 0, y: -2.5 },
      { id: R('0003'), x: 21, y: -2.5 },
      { id: R('000D'), x: 3, y: 0, deps: ['fe_open'] },
      { id: R('000E'), x: 6, y: 2.5 },
      { id: R('000F'), x: 9, y: 2.5 },
      { id: R('0010'), x: 6, y: 0 },
      { id: R('0011'), x: 9, y: 0 },
      { id: R('0012'), x: 12, y: 0 },
      { id: R('0013'), x: 12, y: 2.5 },
      { id: R('0014'), x: 15, y: 0 },
      { id: R('0015'), x: 18, y: 0, size: 1.5, deps: [R('0013'), R('0014')] }
    ]
  },

  // ---- Act VI.4 The Northern Star --------------------------------------------------------------------------------
  {
    chapter: 'w_star.json',
    create: { range: 'starstory', group: 'start', order: 23, style: 2, title: '&6The Northern Star', subtitle: 'Act VI, part four. The Star set back in the sky. The winter remains.', icon: 'winterbound:northern_star_keepsake' },
    quests: [
      { key: 'sr_wrap', x: 9, y: 2.5, title: 'The Winter Remains', subtitle: 'An epilogue', icon: 'minecraft:snow_block',
        description: ['The Star is back. The snow is not going anywhere: this is the North, and it is home now. But the nights are lit, the trains run, the bakery is warm, and every year there will be a festival.',
          'The chronicle is finished. The town is not.'],
        tasks: [check("I've read the epilogue")], deps: [R('0018')] },
      { key: 'sr_register', x: 12, y: 2.5, title: 'The Last Page of the Register', subtitle: 'The Clerk signs off', icon: 'minecraft:written_book',
        description: ['The Commission Clerk adds one more entry to the register, and for once does not make a joke.'],
        tasks: [check("I've read the Clerk's last entry")], deps: ['sr_wrap'],
        rewards: [book('Commission Register, last page', 'The Commission Clerk', [
          'The Commission records the following works completed: a hearth, a market, a bakery, a railway, an observatory, a guard, a workshop, a festival, and a star.',
          'The Commission records that nobody did it alone.\n\nThe Commission remains open. There is always something to build.'])] },
      { key: 'sr_beyond', scope: 'optional', x: 15, y: 2.5, title: 'Beyond the Star', subtitle: 'For those who want more', icon: 'minecraft:compass',
        description: ['There is no new campaign after the Star. &6Beyond the Star&r collects the hardest hunts, the grandest builds and the yearly traditions for anyone who wants to keep going.'],
        tasks: [check("I know where to go next")], deps: ['sr_register'] }
    ],
    move: [
      { id: R('0004'), x: 0, y: -2.5 },
      { id: R('0016'), x: 0, y: 0, size: 1.5, deps: [R('0015')] },
      { id: R('0017'), x: 3, y: 0 },
      { id: R('0018'), x: 6, y: 0, size: 1.5 }
    ]
  }
]
