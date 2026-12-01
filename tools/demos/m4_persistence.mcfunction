# Run after saving/reopening the m4_framework disposable world, with the latest developer probe commands registered.
execute as @a run wbdev dumpstate m4_reloaded
scoreboard objectives remove wb_dev
gamemode survival @a
item replace entity @a inventory.26 with minecraft:air
execute as @a run winterbound claim
execute as @a run wbdev dumpstate m4_pending_delivered_after_reload
execute as @a run winterbound claim
execute as @a run wbdev dumpstate m4_pending_replay_after_reload
execute as @a run winterbound selftest
wbdev dumpregistries
gamemode creative @a
