# Disposable-world demonstration (0.5.0): the Toy Workshop's Create routes running on creative motors.
# Press: iron sheets on a depot become clockwork springs. Mixer: paper and dyes in a basin become wrapping paper.
fill 18 100 38 26 106 44 minecraft:air
fill 18 100 38 26 100 44 minecraft:stone_bricks
setblock 20 101 40 create:depot
setblock 20 103 40 create:mechanical_press[facing=east]
setblock 21 103 40 create:creative_motor[facing=west]
setblock 23 101 40 create:basin
setblock 23 103 40 create:mechanical_mixer
setblock 23 104 40 create:creative_motor[facing=down]
summon item 20.5 102.2 40.5 {Item:{id:"create:iron_sheet",Count:4b}}
summon item 23.5 102.2 40.5 {Item:{id:"minecraft:paper",Count:3b}}
summon item 23.5 102.2 40.5 {Item:{id:"minecraft:red_dye",Count:1b}}
summon item 23.5 102.2 40.5 {Item:{id:"minecraft:green_dye",Count:1b}}
