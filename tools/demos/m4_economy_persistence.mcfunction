# After normal save/reopen; observe finite shop, retained contract coin and entitlement history.
execute as @a run wbdev market inspect
execute as @a run wbdev dumpstate m4_money_reloaded
wbdev dumpregistries
