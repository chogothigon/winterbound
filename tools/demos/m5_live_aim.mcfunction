# Disposable-world live encounter aid (0.5.0): keeps the tester facing the nearest boss every 2 ticks so automated
# clicks can land. Disclosed as assisted aim; it does not change health, AI, damage or invulnerability.
execute as @p at @s if entity @e[type=twilightforest:naga,distance=..40] run tp @s ~ ~ ~ facing entity @e[type=twilightforest:naga,limit=1,sort=nearest] eyes
execute if entity @e[type=twilightforest:naga] run schedule function winterbound:m5_live_aim 2t replace
