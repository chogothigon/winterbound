execute as @a run winterbound contract
execute as @a run wbdev dumpstate m4_contract_duplicate
item replace entity @a hotbar.8 with minecraft:air
execute as @a run winterbound claim
execute as @a run wbdev dumpstate m4_contract_delivered
execute as @a run winterbound claim
execute as @a run wbdev dumpstate m4_contract_replay
gamemode creative @a
ftbquests change_progress @a complete 5A27C4B18E939007
execute as @a run wbdev dumpstate m4_creative_rejected
gamemode survival @a
schedule function winterbound:m4_framework_hearth 25t replace
