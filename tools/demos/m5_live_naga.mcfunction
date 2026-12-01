# Disposable-world live encounter (0.5.0): summon a Naga 10 blocks north of the tester in the m5_arena, AI on.
# Run a kit function first. No invulnerability. Pair with m5_live_aim.
kill @e[tag=wb_target]
summon twilightforest:naga 310 180 306 {Tags:["wb_target"]}
schedule function winterbound:m5_live_aim 2t replace
