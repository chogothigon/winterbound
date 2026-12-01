# Developer-only disposable medieval combat arena (alpha.5). Absolute location: x 30..54, y 100, z 20..44.
# Run only in a disposable world: it replaces the area and enables the [WB-PROBE] damage log.
scoreboard objectives add wb_dev dummy
kill @e[type=!minecraft:player,x=30,y=99,z=20,dx=24,dy=12,dz=24]
kill @e[type=takesapillage:clay_golem]
fill 30 100 20 54 110 44 minecraft:air
fill 30 99 20 54 99 44 minecraft:packed_mud
fill 30 100 20 54 101 20 minecraft:spruce_fence
fill 30 100 44 54 101 44 minecraft:spruce_fence
fill 30 100 20 30 101 44 minecraft:spruce_fence
fill 54 100 20 54 101 44 minecraft:spruce_fence
fill 31 100 22 33 100 22 minecraft:air
# Weapon racks: vanilla, Better Combat movesets on Simply Swords, Epic Knights two-handers and shields.
setblock 32 100 24 minecraft:barrel[facing=up]{CustomName:'"Vanilla and Simply Swords"',Items:[{Slot:0b,id:"minecraft:iron_sword",Count:1b},{Slot:1b,id:"minecraft:iron_axe",Count:1b},{Slot:2b,id:"minecraft:shield",Count:1b},{Slot:3b,id:"minecraft:bow",Count:1b},{Slot:4b,id:"minecraft:arrow",Count:64b},{Slot:5b,id:"minecraft:crossbow",Count:1b},{Slot:9b,id:"simplyswords:iron_longsword",Count:1b},{Slot:10b,id:"simplyswords:iron_rapier",Count:1b},{Slot:11b,id:"simplyswords:iron_glaive",Count:1b},{Slot:12b,id:"simplyswords:iron_greataxe",Count:1b},{Slot:13b,id:"simplyswords:iron_spear",Count:1b},{Slot:14b,id:"simplyswords:iron_twinblade",Count:1b},{Slot:15b,id:"simplyswords:iron_katana",Count:1b},{Slot:16b,id:"simplyswords:iron_greathammer",Count:1b}]}
setblock 34 100 24 minecraft:barrel[facing=up]{CustomName:'"Epic Knights arms and armor"',Items:[{Slot:0b,id:"magistuarmory:iron_claymore",Count:1b},{Slot:1b,id:"magistuarmory:iron_zweihander",Count:1b},{Slot:2b,id:"magistuarmory:iron_heavymace",Count:1b},{Slot:3b,id:"magistuarmory:iron_pike",Count:1b},{Slot:4b,id:"magistuarmory:iron_shortsword",Count:1b},{Slot:5b,id:"magistuarmory:iron_kiteshield",Count:1b},{Slot:6b,id:"magistuarmory:iron_heatershield",Count:1b},{Slot:7b,id:"magistuarmory:iron_buckler",Count:1b},{Slot:9b,id:"magistuarmory:armet",Count:1b},{Slot:10b,id:"magistuarmory:knight_chestplate",Count:1b},{Slot:11b,id:"magistuarmory:knight_leggings",Count:1b},{Slot:12b,id:"magistuarmory:knight_boots",Count:1b},{Slot:13b,id:"magistuarmory:chainmail_helmet",Count:1b},{Slot:14b,id:"magistuarmory:gambeson_chestplate",Count:1b},{Slot:18b,id:"magistuarmory:steel_ingot",Count:16b}]}
# Training dummies (cannot move or attack) and one live sparring opponent behind a gate.
summon minecraft:husk 42 100 28 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Dummy: unarmored"',Rotation:[180f,0f]}
summon minecraft:husk 46 100 28 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Dummy: iron armor"',Rotation:[180f,0f],ArmorItems:[{id:"minecraft:iron_boots",Count:1b},{id:"minecraft:iron_leggings",Count:1b},{id:"minecraft:iron_chestplate",Count:1b},{id:"minecraft:iron_helmet",Count:1b}],ArmorDropChances:[0f,0f,0f,0f]}
summon minecraft:iron_golem 50 100 28 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Dummy: 100 HP"',Rotation:[180f,0f]}
fill 40 100 38 52 102 42 minecraft:spruce_fence hollow
fill 41 100 39 51 101 41 minecraft:air
setblock 46 100 38 minecraft:spruce_fence_gate[facing=north]
summon minecraft:vindicator 46 100 40 {PersistenceRequired:1b,CustomName:'"Sparring vindicator"',HandItems:[{id:"minecraft:iron_axe",Count:1b},{}],HandDropChances:[0f,0f]}
time set day
weather clear
gamerule doMobSpawning false
gamerule keepInventory true
tp @p 42 100 24 180 0
say [WinterBound] Arena ready. Barrels behind you hold vanilla, Simply Swords and Epic Knights gear. Three dummies stand ahead; open the north gate to spar with a live vindicator. Damage is logged as [WB-PROBE] lines.
