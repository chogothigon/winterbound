execute as @a run winterbound select winter_market
item replace entity @a hotbar.0 with minecraft:cookie 16
execute as @a run winterbound contribute
execute as @a run wbdev dumpstate m4_explicit_cap
execute as @a run winterbound select auto
wbdev dumpregistries
gamemode creative @a
say [WB-M4] Framework probes finished. Review local snapshots; no multiplayer claim.
