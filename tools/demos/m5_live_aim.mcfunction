# Disposable-world live encounter aid (0.5.0): keeps the tester facing the tagged boss every 2 ticks so automated
# clicks can land. Disclosed as assisted aim (it also cancels the tester's knockback); health, AI and damage are untouched.
execute as @p at @s if entity @e[tag=wb_target,distance=..48] run tp @s ~ ~ ~ facing entity @e[tag=wb_target,limit=1,sort=nearest] feet
execute if entity @e[tag=wb_target] run schedule function winterbound:m5_live_aim 2t replace
