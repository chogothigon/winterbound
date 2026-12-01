# Developer-only boss damage gallery (alpha.5). Absolute location: x 30..70, y 100, z 58..170.
# Spawns frozen (NoAI) representative bosses so weapons, bullets and spells can be compared safely.
# Not an encounter test: frozen bosses do not use abilities, phases or arenas. Disposable worlds only.
scoreboard objectives add wb_dev dummy
kill @e[type=!minecraft:player,x=30,y=95,z=58,dx=40,dy=30,dz=112]
fill 30 99 58 70 99 170 minecraft:stone_bricks
fill 30 100 58 70 115 170 minecraft:air
summon twilightforest:naga 52 100 60 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon twilightforest:lich 52 100 72 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon twilightforest:minoshroom 52 100 84 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon mowziesmobs:ferrous_wroughtnaut 52 100 96 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon mowziesmobs:frostmaw 52 100 108 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon cataclysm:netherite_monstrosity 52 100 120 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon cataclysm:ignis 52 100 132 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon blue_skies:summoner 52 100 144 {NoAI:1b,PersistenceRequired:1b,Rotation:[90f,0f]}
summon minecraft:wither 52 100 156 {NoAI:1b,PersistenceRequired:1b,Invul:0,Rotation:[90f,0f]}
time set day
weather clear
gamerule doMobSpawning false
gamerule keepInventory true
say [WinterBound] Boss gallery ready: nine frozen bosses in lanes 12 blocks apart along z 60..156, facing west. Damage is logged as [WB-PROBE] lines.
