# Disposable economy pending-delivery test; replaces inventory.
gamemode survival @a
scoreboard objectives remove wb_dev
item replace entity @a hotbar.0 with minecraft:carrot 64
item replace entity @a hotbar.1 with minecraft:stone 64
item replace entity @a hotbar.2 with minecraft:stone 64
item replace entity @a hotbar.3 with minecraft:stone 64
item replace entity @a hotbar.4 with minecraft:stone 64
item replace entity @a hotbar.5 with minecraft:stone 64
item replace entity @a hotbar.6 with minecraft:stone 64
item replace entity @a hotbar.7 with minecraft:stone 64
item replace entity @a hotbar.8 with minecraft:stone 64
item replace entity @a inventory.0 with minecraft:stone 64
item replace entity @a inventory.1 with minecraft:stone 64
item replace entity @a inventory.2 with minecraft:stone 64
item replace entity @a inventory.3 with minecraft:stone 64
item replace entity @a inventory.4 with minecraft:stone 64
item replace entity @a inventory.5 with minecraft:stone 64
item replace entity @a inventory.6 with minecraft:stone 64
item replace entity @a inventory.7 with minecraft:stone 64
item replace entity @a inventory.8 with minecraft:stone 64
item replace entity @a inventory.9 with minecraft:stone 64
item replace entity @a inventory.10 with minecraft:stone 64
item replace entity @a inventory.11 with minecraft:stone 64
item replace entity @a inventory.12 with minecraft:stone 64
item replace entity @a inventory.13 with minecraft:stone 64
item replace entity @a inventory.14 with minecraft:stone 64
item replace entity @a inventory.15 with minecraft:stone 64
item replace entity @a inventory.16 with minecraft:stone 64
item replace entity @a inventory.17 with minecraft:stone 64
item replace entity @a inventory.18 with minecraft:stone 64
item replace entity @a inventory.19 with minecraft:stone 64
item replace entity @a inventory.20 with minecraft:stone 64
item replace entity @a inventory.21 with minecraft:stone 64
item replace entity @a inventory.22 with minecraft:stone 64
item replace entity @a inventory.23 with minecraft:stone 64
item replace entity @a inventory.24 with minecraft:stone 64
item replace entity @a inventory.25 with minecraft:stone 64
item replace entity @a inventory.26 with minecraft:stone 64
execute as @a run winterbound contract daily_produce
execute as @a run wbdev dumpstate m4_money_full
schedule function winterbound:m4_money_claim 25t replace
