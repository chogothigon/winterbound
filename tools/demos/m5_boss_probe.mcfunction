# Disposable-world mechanism check (0.5.0): boss participation through real damage attributed to the player.
# Not a balance test: /damage bypasses weapons. Summons a Naga beside the player, wounds it twice and finishes it.
summon twilightforest:naga ~3 ~ ~
damage @e[type=twilightforest:naga,limit=1,sort=nearest] 20 minecraft:player_attack by @p
schedule function winterbound:m5_boss_probe_end 20t replace
