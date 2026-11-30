# Disposable developer test only; run after building winter_station.
tp @a 14 101 0 90 0
effect clear @a cold_sweat:grace
say [WB probe] Outside baseline: grace removed; no temperature-setting commands are used.
temperature get @a world
temperature get @a body
gamerule randomTickSpeed 100
schedule function winterbound:winter_crop_probe 1200t replace
