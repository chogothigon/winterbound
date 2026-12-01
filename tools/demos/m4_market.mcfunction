# Disposable developer stall. Replaces the small fixture area and grants test money, never campaign issuance.
scoreboard objectives add wb_dev dummy
fill 10 100 -2 16 100 3 minecraft:spruce_planks
fill 10 105 -2 16 105 3 minecraft:spruce_slab
setblock 10 101 -2 minecraft:spruce_fence
setblock 10 102 -2 minecraft:spruce_fence
setblock 10 103 -2 minecraft:spruce_fence
setblock 10 104 -2 minecraft:spruce_fence
setblock 16 101 -2 minecraft:spruce_fence
setblock 16 102 -2 minecraft:spruce_fence
setblock 16 103 -2 minecraft:spruce_fence
setblock 16 104 -2 minecraft:spruce_fence
setblock 13 104 0 minecraft:lantern[hanging=true]
setblock 13 101 0 minecraft:air
setblock 13 101 0 lightmanscurrency:shelf_oak
execute as @a run wbdev market setup
tp @a 13.5 101 2.5 180 30
gamemode survival @a
item replace entity @a hotbar.0 with lightmanscurrency:coin_copper 16
item replace entity @a hotbar.1 with minecraft:oak_planks 16
item replace entity @a hotbar.2 with minecraft:air
item replace entity @a hotbar.3 with minecraft:air
say [WB-M4] Finite player-owned stall ready: 2 bread for 1 HC; buys 8 planks for 1 HC from an 8-HC budget. Sneak-use to manage; use normally to shop.
