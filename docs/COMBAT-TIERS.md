# Combat styles and preliminary encounter tiers

Drafted 2026-11-30 for 0.2.0-alpha.5. **Proposal, not a balanced roster.** Boss names and order come from the installed mods' own progression; health values below were read from frozen test spawns ([evidence](testing/alpha5-01.json)). No live boss fight, arena, phase or loot table has been tested yet.

## Distinct styles

| Style | Mechanical identity | Cost and limit |
|---|---|---|
| Medieval melee (Better Combat, Simply Swords, Epic Knights) | Swing patterns, reach, combos, shields; no consumables | Positioning and stamina of attack timing; armor matters most |
| Ranged traditional (bows, crossbows) | Cheap ammunition, vanilla projectile rules | Lower burst; projectile immunities apply |
| Firearms (TaCZ) | Burst damage at range, armor-piercing share, headshots | Create-tier manufacturing, ammunition crafting, reload windows. Server damage multiplier 0.6 (ADR-021) |
| Combat magic (Iron's Spells) | Elemental spells, mana pool, cooldowns | Mana regeneration and spell tiers; school resistances |
| Utility/support magic (Ars Nouveau, Iron's holy/nature) | Healing, growth, transport, building, light | Source infrastructure; rituals tie up a brazier |

Hybrid adventure equipment (Twilight Forest, Cataclysm, Mowzie's, Blue Skies drops) should complement a style rather than replace all of them.

## Preliminary tiers

| Tier | Expected kit | Representative encounters (installed) | Notes |
|---|---|---|---|
| 0 Settlement | Wood/stone/iron tools, leather/wool clothing | Ordinary mobs, cold | Casual players never need to leave this tier for building, food, Christmas or community work |
| 1 Early adventure | Iron/steel melee, bow, frontier firearms (pistols, lever/bolt rifles), novice spells | Twilight Naga (120 HP) and Lich (100 HP), Mowzie's Frostmaw (250 HP, winter-themed), Ferrous Wroughtnaut, Iron's ice spider dens, YUNG dungeons, Elder Guardian | Frostmaw is a strong winter set piece but has 2× Naga health; consider it late tier 1 |
| 2 Mid adventure | Diamond/steel, workshop firearms (precision mechanism), mage-tier spellbooks | Twilight Minoshroom (120 HP) and Hydra, Knight Phantoms; Blue Skies Summoner (350 HP) and Alchemist; Cataclysm Netherite Monstrosity (600 HP, armor 12); Iron's catacombs/citadel bosses; Wither (300 HP) | Wither and Monstrosity resist ordinary hits strongly; plan cooperative fights |
| 3 Late expedition | Netherite, heavy firearms, archmage spells | Twilight Ur-Ghast, Alpha Yeti, Snow Queen; Blue Skies Starlit Crusher and Arachnarch; Cataclysm Ignis (450 HP), Ender Guardian, Harbinger, Leviathan, Ancient Remnant, Maledictus; Ender Dragon, Warden | Ignis ignores bullet and arrow damage types (observed), so melee or magic is required |

## Progression-breaking interactions found or suspected

1. **Guns ignore projectile immunities.** TaCZ bullet damage types are not tagged `minecraft:is_projectile`; the Wither's armored phase and similar rules will not stop them. Options: add the bullet types to the projectile tag (makes guns respect immunities) or accept guns as the "anti-immunity" style. Decision pending a live Wither test.
2. **Ignis rejects bullets and arrows.** Ranged-only players cannot finish Ignis. Acceptable as a late challenge if the questbook never makes Ignis mandatory.
3. **Raw-iron guns were too early.** TaCZ default recipes made an AK from 38 iron. Alpha.5 re-tiers guns on Create parts (ADR-021).
4. **DPS gap.** At the default multiplier an AK delivered ~90 damage per second against ~10 for an iron sword. The 0.6 multiplier narrows this; ammunition cost does the rest. Re-measure after live fights.
5. **Simply Swords uniques** use a soft-pity loot system (unique weight 0.05, villages excluded). Their power versus tier is unreviewed.
6. **Iron's ice spider patrols** would roam an always-snowy Overworld; disabled for settlement safety.

## Next measurements

Live fights (AI on) per tier with one kit per style, recording time-to-kill, ammunition and mana spent, deaths and loot. Record encounters needing multiplayer raid balancing: Hydra, Ur-Ghast, Netherite Monstrosity, Ignis, Harbinger, Leviathan, Wither, Ender Dragon. These belong to the deferred server phase for group scaling.
