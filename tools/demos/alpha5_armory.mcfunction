# Developer-only disposable firearms range (alpha.5). Absolute location: x 30..70, y 100, z -10..10.
# Run only in a disposable world: it replaces the area and enables the [WB-PROBE] damage log.
scoreboard objectives add wb_dev dummy
kill @e[type=!minecraft:player,x=30,y=99,z=-10,dx=45,dy=14,dz=20]
fill 30 100 -10 70 112 10 minecraft:air
fill 30 99 -10 70 99 10 minecraft:polished_andesite
fill 30 100 -10 36 100 10 minecraft:spruce_planks
# Workshop: gun smith table, ammo and attachment workbenches, supply barrel.
setblock 31 101 -6 tacz:gun_smith_table[facing=east]
setblock 31 101 -3 tacz:workbench_a{BlockId:"tacz:ammo_workbench"}
setblock 31 101 0 tacz:workbench_c{BlockId:"tacz:attachment_workbench"}
setblock 31 101 4 minecraft:barrel[facing=east]{Items:[{Slot:0b,id:"tacz:modern_kinetic_gun",Count:1b,tag:{GunId:"tacz:m1911",GunFireMode:"SEMI",GunCurrentAmmoCount:8,HasBulletInBarrel:1b}},{Slot:1b,id:"tacz:modern_kinetic_gun",Count:1b,tag:{GunId:"tacz:ak47",GunFireMode:"AUTO",GunCurrentAmmoCount:30,HasBulletInBarrel:1b}},{Slot:2b,id:"tacz:modern_kinetic_gun",Count:1b,tag:{GunId:"tacz:m870",GunFireMode:"SEMI",GunCurrentAmmoCount:5,HasBulletInBarrel:1b}},{Slot:3b,id:"tacz:modern_kinetic_gun",Count:1b,tag:{GunId:"tacz:kar98",GunFireMode:"SEMI",GunCurrentAmmoCount:4,HasBulletInBarrel:1b}},{Slot:9b,id:"tacz:ammo",Count:64b,tag:{AmmoId:"tacz:45acp"}},{Slot:10b,id:"tacz:ammo",Count:64b,tag:{AmmoId:"tacz:762x39"}},{Slot:11b,id:"tacz:ammo",Count:32b,tag:{AmmoId:"tacz:12g"}},{Slot:12b,id:"tacz:ammo",Count:32b,tag:{AmmoId:"tacz:792x57"}},{Slot:18b,id:"tacz:attachment",Count:1b,tag:{AttachmentId:"tacz:scope_acog_ta31"}},{Slot:19b,id:"tacz:attachment",Count:1b,tag:{AttachmentId:"tacz:grip_vertical_military"}},{Slot:20b,id:"tacz:attachment",Count:1b,tag:{AttachmentId:"tacz:muzzle_silencer_phantom_s1"}},{Slot:21b,id:"tacz:attachment",Count:1b,tag:{AttachmentId:"tacz:extended_mag_1"}},{Slot:22b,id:"minecraft:iron_ingot",Count:64b},{Slot:23b,id:"minecraft:copper_ingot",Count:64b},{Slot:24b,id:"minecraft:gunpowder",Count:64b},{Slot:25b,id:"minecraft:oak_log",Count:32b},{Slot:26b,id:"minecraft:lapis_lazuli",Count:16b}]}
# Lanes at 10, 25 and 40 blocks east of the firing line (x 36). Targets cannot move.
setblock 46 100 -6 tacz:target[facing=west]
setblock 61 100 -6 tacz:target[facing=west]
summon minecraft:zombie 46 100 -2 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Range zombie 10m"',Rotation:[90f,0f],ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b}],ArmorDropChances:[0f,0f,0f,0f]}
summon minecraft:zombie 61 100 -2 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Range zombie 25m"',Rotation:[90f,0f],ArmorItems:[{},{},{},{id:"minecraft:leather_helmet",Count:1b}],ArmorDropChances:[0f,0f,0f,0f]}
summon minecraft:husk 46 100 2 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Armored husk 10m"',Rotation:[90f,0f],ArmorItems:[{id:"minecraft:iron_boots",Count:1b},{id:"minecraft:iron_leggings",Count:1b},{id:"minecraft:iron_chestplate",Count:1b},{id:"minecraft:iron_helmet",Count:1b}],ArmorDropChances:[0f,0f,0f,0f]}
summon minecraft:iron_golem 61 100 4 {NoAI:1b,PersistenceRequired:1b,CustomName:'"Tank golem 25m (100 HP)"',Rotation:[90f,0f]}
fill 75 100 -10 75 108 10 minecraft:stone_bricks
time set day
weather clear
gamerule doMobSpawning false
gamerule keepInventory true
tp @p 34 100 0 -90 0
say [WinterBound] Firearms range ready. Barrel at your left: pistol, rifle, shotgun, bolt rifle, ammo and four attachments. Workbenches are behind you. Damage is logged as [WB-PROBE] lines.
