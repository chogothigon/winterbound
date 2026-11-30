# Accelerated growth diagnostic with a nearby player; restores the normal tick rate.
execute if block 3 101 -4 minecraft:wheat[age=7] run say [WB probe] Covered wheat matured.
execute if block 3 101 1 minecraft:carrots[age=7] run say [WB probe] Covered carrots matured.
execute if block 3 100 0 minecraft:water run say [WB probe] Covered farm water is liquid.
gamerule randomTickSpeed 3
temperature get @a world
temperature get @a body
