# Tier-1 firearm kit: TaCZ M1911 pistol (8-round magazine) with 64 rounds of .45 ACP, full iron armour.
gamemode survival @p
effect clear @p
clear @p
item replace entity @p weapon.mainhand with tacz:modern_kinetic_gun{GunId:"tacz:m1911",GunFireMode:"SEMI",GunCurrentAmmoCount:8,HasBulletInBarrel:1b}
item replace entity @p hotbar.1 with tacz:ammo{AmmoId:"tacz:45acp"} 64
item replace entity @p armor.head with minecraft:iron_helmet
item replace entity @p armor.chest with minecraft:iron_chestplate
item replace entity @p armor.legs with minecraft:iron_leggings
item replace entity @p armor.feet with minecraft:iron_boots
effect give @p minecraft:instant_health 1 5
effect give @p minecraft:saturation 1 20
