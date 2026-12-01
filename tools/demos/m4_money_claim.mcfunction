execute as @a run winterbound contract daily_produce
execute as @a run wbdev dumpstate m4_money_duplicate
item replace entity @a hotbar.8 with minecraft:air
execute as @a run winterbound claim
execute as @a run wbdev dumpstate m4_money_delivered
execute as @a run winterbound claim
execute as @a run wbdev dumpstate m4_money_replay
wbdev dumpregistries
scoreboard objectives add wb_dev dummy
gamemode creative @a
