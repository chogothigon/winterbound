# Disposable-world live encounter (0.5.0): tier-1 melee kit against a Naga on open ground, AI on.
# Kit: Simply Swords iron longsword, full iron armour, shield in the offhand; no potions, no invulnerability.
gamemode survival @p
effect clear @p
item replace entity @p weapon.mainhand with simplyswords:iron_longsword
item replace entity @p weapon.offhand with minecraft:shield
item replace entity @p armor.head with minecraft:iron_helmet
item replace entity @p armor.chest with minecraft:iron_chestplate
item replace entity @p armor.legs with minecraft:iron_leggings
item replace entity @p armor.feet with minecraft:iron_boots
effect give @p minecraft:instant_health 1 5
summon twilightforest:naga ~ ~ ~8
schedule function winterbound:m5_live_aim 2t replace
