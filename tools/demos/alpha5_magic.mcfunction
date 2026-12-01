# Developer-only disposable Ars Nouveau garden (alpha.5). Absolute location: x -40..-20, y 100, z 20..40.
# Demonstrates noncombat magic: a source-powered growth ritual over crops, a Starbuncle courier and spell books.
# The creative source jar is a test convenience only; survival players fill ordinary jars from sourcelinks.
scoreboard objectives add wb_dev dummy
kill @e[type=!minecraft:player,x=-40,y=99,z=20,dx=20,dy=12,dz=20]
fill -40 100 20 -20 110 40 minecraft:air
fill -40 99 20 -20 99 40 minecraft:stone_bricks
# Garden: 7 x 7 covered farmland around a ritual brazier. Stone floor keeps Overgrowth from sprouting grass outside the beds.
fill -34 99 24 -28 99 30 minecraft:farmland[moisture=7]
setblock -31 99 27 minecraft:water
fill -34 100 24 -28 100 30 minecraft:wheat[age=0]
fill -33 100 25 -29 100 25 minecraft:carrots[age=0]
fill -33 100 29 -29 100 29 minecraft:potatoes[age=0]
setblock -31 99 27 minecraft:stone_bricks
setblock -31 100 27 ars_nouveau:ritual_brazier
setblock -32 99 27 minecraft:water
setblock -26 100 27 ars_nouveau:creative_source_jar
setblock -26 100 25 ars_nouveau:agronomic_sourcelink
setblock -25 100 25 ars_nouveau:source_jar
fill -35 104 23 -27 104 31 minecraft:glass
setblock -31 103 27 minecraft:lantern[hanging=true]
# Courier: Starbuncle moves items from the west chest to the east chest once assigned with the Dominion Wand.
setblock -36 100 34 minecraft:chest[facing=east]{Items:[{Slot:0b,id:"minecraft:cobblestone",Count:64b},{Slot:1b,id:"minecraft:oak_log",Count:32b}]}
setblock -28 100 34 minecraft:chest[facing=west]
summon ars_nouveau:starbuncle -32 100 34 {PersistenceRequired:1b,CustomName:'"Courier Starbuncle"'}
# Study supplies.
setblock -24 100 33 ars_nouveau:scribes_table[facing=west,part=head]
setblock -24 100 32 minecraft:barrel[facing=up]{CustomName:'"Ars Nouveau study kit"',Items:[{Slot:0b,id:"ars_nouveau:novice_spell_book",Count:1b},{Slot:1b,id:"ars_nouveau:dominion_wand",Count:1b},{Slot:2b,id:"ars_nouveau:ritual_overgrowth",Count:2b},{Slot:3b,id:"ars_nouveau:ritual_harvest",Count:1b},{Slot:4b,id:"ars_nouveau:ritual_sunrise",Count:1b},{Slot:5b,id:"ars_nouveau:starbuncle_charm",Count:1b},{Slot:6b,id:"ars_nouveau:whirlisprig_charm",Count:1b},{Slot:7b,id:"ars_nouveau:worn_notebook",Count:1b},{Slot:9b,id:"ars_nouveau:source_gem",Count:32b},{Slot:10b,id:"minecraft:wheat_seeds",Count:32b},{Slot:11b,id:"minecraft:bone_meal",Count:16b},{Slot:12b,id:"ars_nouveau:magebloom",Count:8b}]}
time set day
weather clear
gamerule doMobSpawning false
tp @p -26 100 30 180 30
say [WinterBound] Magic garden ready. Hold a Ritual of Overgrowth tablet and use it on the brazier in the garden centre (source comes from the jar to the east), then watch the covered crops. Use the Dominion Wand on the Starbuncle, then on the east chest, to start the courier. Study kit in the barrel.
