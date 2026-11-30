# Disposable developer test only. Compare with the preceding outside baseline.
item replace entity @a armor.head with minecraft:leather_helmet
item replace entity @a armor.chest with minecraft:leather_chestplate
item replace entity @a armor.legs with minecraft:leather_leggings
item replace entity @a armor.feet with minecraft:leather_boots
tp @a -4 101 1 180 0
say [WB probe] Wool-recipe leather clothes equipped; beside the lit campfire under the shelter roof.
temperature get @a world
temperature get @a body
