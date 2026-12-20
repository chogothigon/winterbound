// 0.10.0-beta.2: explain the Star Ward arena on the item (owner spec 2026-12-20). Sizes match the Standard preset in
// server_scripts/60_longest_night_definitions.js; the survey report shows the chosen size.
ItemEvents.tooltip(event => {
  event.add('winterbound:star_ward', [
    Text.gray('Place on open ground away from homes. It surveys the arena:'),
    Text.aqua(' Build radius (24 blocks): your fortress and stations.'),
    Text.aqua(' Arrival ring (24-48 blocks): open, walkable ground'),
    Text.aqua(' where monsters arrive. Never inside your walls.'),
    Text.gray('Compact 16/32 and Grand 32/64 arenas are offered too.')
  ])
})
