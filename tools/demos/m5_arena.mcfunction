# Disposable-world live encounter arena (0.5.0): flat 41x41 smooth stone floor at y 179 in the sky above
# x 290..330, z 290..330, ringed by barrier walls so bosses cannot wander off or hide behind terrain.
# Force-loads the chunks first and builds 2 seconds later (m5_arena_build); slow falling covers the wait.
weather clear
time set noon
gamerule doMobSpawning false
forceload add 288 288 332 332
effect give @p minecraft:slow_falling 10
tp @p 310 200 296 0 0
schedule function winterbound:m5_arena_build 40t replace
