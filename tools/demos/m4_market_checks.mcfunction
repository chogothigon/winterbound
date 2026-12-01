# Run after m4_market in a disposable marked developer world. Native LC trade API, no replacement money implementation.
execute as @a run wbdev dumpstate m4_market_before
execute as @a run wbdev market buy
execute as @a run wbdev market sell
execute as @a run wbdev dumpstate m4_market_one_each
execute as @a run wbdev market buy
execute as @a run wbdev market buy
execute as @a run wbdev market buy
execute as @a run wbdev market buy
execute as @a run wbdev market buy
execute as @a run wbdev market buy
execute as @a run wbdev market sell
execute as @a run wbdev market sell
execute as @a run wbdev dumpstate m4_market_exhausted
tp @a 13.5 101 2.5 180 30
