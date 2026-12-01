# Tier-1 medieval kit: Simply Swords iron longsword, shield, full iron armour, no potions.
gamemode survival @p
effect clear @p
clear @p
item replace entity @p weapon.mainhand with simplyswords:iron_longsword
item replace entity @p weapon.offhand with minecraft:shield
item replace entity @p armor.head with minecraft:iron_helmet
item replace entity @p armor.chest with minecraft:iron_chestplate
item replace entity @p armor.legs with minecraft:iron_leggings
item replace entity @p armor.feet with minecraft:iron_boots
effect give @p minecraft:instant_health 1 5
effect give @p minecraft:saturation 1 20
