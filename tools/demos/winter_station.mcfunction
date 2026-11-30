# Developer-only disposable test station. Absolute location: 0 101 0.
# Run only in a disposable world; this replaces a 27 x 9 x 19 area.
fill -9 100 -9 17 108 9 minecraft:air
fill -9 100 -9 17 100 9 minecraft:stone_bricks
fill -8 101 -6 0 104 6 minecraft:spruce_planks hollow
fill -7 101 -5 -1 103 5 minecraft:air
fill -5 101 6 -4 102 6 minecraft:air
fill -8 104 -6 0 104 6 minecraft:glass
setblock -6 101 -2 minecraft:campfire
setblock -2 101 -3 minecraft:crafting_table
setblock -2 101 -2 minecraft:furnace
setblock -2 101 -1 minecraft:barrel{Items:[{Slot:0b,id:"minecraft:leather_helmet",Count:1b},{Slot:1b,id:"minecraft:leather_chestplate",Count:1b},{Slot:2b,id:"minecraft:leather_leggings",Count:1b},{Slot:3b,id:"minecraft:leather_boots",Count:1b},{Slot:4b,id:"minecraft:rabbit_stew",Count:1b},{Slot:5b,id:"farmersdelight:hot_cocoa",Count:1b},{Slot:6b,id:"minecraft:bone_meal",Count:32b},{Slot:7b,id:"minecraft:wheat_seeds",Count:16b},{Slot:8b,id:"minecraft:carrot",Count:16b},{Slot:9b,id:"minecraft:white_wool",Count:64b},{Slot:10b,id:"minecraft:string",Count:16b}]}
setblock -6 103 4 minecraft:lantern
fill 3 100 -4 7 100 4 minecraft:farmland[moisture=7]
fill 3 101 -4 7 101 -1 minecraft:wheat[age=0]
fill 3 101 1 7 101 4 minecraft:carrots[age=0]
fill 3 100 0 7 100 0 minecraft:water
fill 2 104 -5 8 104 5 minecraft:glass
setblock 4 103 -4 minecraft:lantern[hanging=true]
setblock 6 103 4 minecraft:lantern[hanging=true]
setworldspawn -4 101 3
time set day
weather rain
gamerule doMobSpawning false
say WinterBound disposable winter station ready: shelter west, covered crops east, outside exposure platform farther east. Supplies in barrel. This is a test fixture, not a survival reward.
