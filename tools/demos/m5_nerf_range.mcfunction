# Disposable-world measurement (0.5.0): one stationary husk target 3 blocks ahead, in whichever dimension the
# tester stands. Compare logged [WB-PROBE] hit damage for the same weapon in the Overworld and in Everbright.
kill @e[tag=wb_target]
execute at @p run fill ~-4 ~-1 ~-4 ~4 ~-1 ~6 minecraft:smooth_stone
execute at @p run fill ~-4 ~ ~-4 ~4 ~3 ~6 minecraft:air
execute at @p run summon minecraft:husk ~ ~ ~3 {NoAI:1b,PersistenceRequired:1b,Tags:["wb_target"],Health:500f,Attributes:[{Name:"generic.max_health",Base:500d}]}
schedule function winterbound:m5_live_aim 2t replace
