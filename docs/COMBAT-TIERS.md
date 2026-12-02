# Combat styles and encounter roster

Updated 2026-12-02 for 0.9.0 (earlier: 0.6.0 The Longest Night). **Design roster, not a balance certificate.** Tier assignments follow each mod's own progression and the health values read in [alpha5-01](testing/alpha5-01.json). Live AI-enabled evidence is listed per encounter in [echoes-01](testing/echoes-01.json); event checks are in [longest-night-01](testing/longest-night-01.json); unlisted live encounters remain untested. Multiplayer raid scaling is deferred (ADR-017).

## Distinct styles

| Style | Mechanical identity | Cost and limit |
|---|---|---|
| Medieval melee (Better Combat, Simply Swords, Epic Knights) | Swing patterns, reach, shields; no consumables | Positioning; armour matters most |
| Ranged traditional (bows, crossbows) | Cheap ammunition, vanilla projectile rules | Lower burst; projectile immunities apply |
| Firearms (TaCZ) | Burst damage at range, armour piercing, headshots | Create-tier manufacturing, ammunition crafting, reloads. Damage multiplier 0.6 (ADR-021) |
| Combat magic (Iron's Spells) | Elemental spells, mana, cooldowns | Mana regeneration and spell tiers; school resistances |
| Support magic (Ars Nouveau, Iron's holy/nature) | Healing, growth, transport, wards | Source infrastructure; rituals |

## Roster (questbook: Legendary Hunts, Twilight and Skyland chapters)

Credit for every listed boss is **participation**: deal at least min(20, 5% maximum health) in positive post-mitigation damage, hit within the last 60 seconds and be within its radius when it dies (64 blocks; 96 for Hydra, Ur-Ghast, Leviathan, Wither; 192 for the Ender Dragon), in Survival/Adventure, without the developer objective. Killing blows and trophies are not required and not sufficient.

| Tier | Encounters | Expected kit | Notes |
|---|---|---|---|
| 0 Settlement | Ordinary mobs, cold | Wood/stone/iron, leather and wool | Casual players never need to leave this tier |
| 1 Early | Naga, Lich, Minoshroom, Alpha Yeti; Elder Guardian; Umvuthi; Ferrous Wroughtnaut; Frostmaw (late tier 1) | Iron/steel melee, bow, frontier firearms, novice spells | Twilight guardians unlock regions; Frostmaw is the winter set piece |
| 2 Intermediate | Hydra, Knight Phantoms (six), Ur-Ghast; Summoner, Alchemist; Netherite Monstrosity; Dead King; Wither; Ender Dragon (2–3) | Diamond/steel, workshop firearms, mage spellbooks, native skyland gear | Wither and Monstrosity resist ordinary hits; Blue Skies weakens imported gear |
| 3 Advanced | Snow Queen, Starlit Crusher, Arachnarch; Maledictus; Ignis; Echo of Tyros | Netherite, heavy firearms, archmage spells | Ignis ignores arrows and bullets (observed alpha.5): melee or magic only |
| 4 Legendary | Harbinger, Ender Guardian, Leviathan, Ancient Remnant | Best kit, potions, groups | Intended for experienced players or eventual cooperative groups |

No community objective needs any single boss: Star Fragments have 31 sources, 17 without combat, and a Standard goal of 12 (see [Star Fragments](balance/star-fragments.md)).

## Progression restrictions verified (installed jars)

- **Twilight Forest 4.3.2508** restriction data: swamp, dark forest and snowy forest locked until `progress_lich`; fire swamp until `progress_labyrinth`; dark-forest centre until `progress_knights`; glacier until `progress_yeti`; highlands until `progress_merge`; thornlands/final plateau until `progress_troll`. Enforcement is by status effect in the region (hunger, darkness, fire, frost, acid rain), so flight, teleportation, firearms or magic do not lift a lock; only the progression advancement does. Portals outside the Overworld are disabled (`allowPortalsInOtherDimensions = false`). The Final Castle has no boss in this version.
- **Blue Skies 1.3.31**: non-native weapons deal reduced direct and projectile damage and non-native tools mine slower inside Everbright/Everdawn (`SkiesEntityHooks.nerfDamage`, `nerfIndirectDamage`, `PlayerHooks.modifyBreakSpeed`); dungeons block ender pearls, chorus teleport and most block breaking/placing (`DungeonBalancingChecks`). The TaCZ gap was measured and adjusted in ADR-039; Iron's/Ars projectiles remain unmeasured.

## Interactions and decisions

1. **Wither armour vs bullets.** The armoured phase rejects arrow entities only; TaCZ bullets still hit (observed alpha.5) even though bullets carry the projectile tag. 0.8.0 accepted this. **0.9.0 reverses it (ADR-053):** while the Wither is armoured, bullet hits are cancelled, matching arrows. Below half health the Wither now needs melee or magic, like Ignis; firearms still work in its first phase. Static-validated only; the live check is in the list below.
2. **Ignis rejects bullets and arrows.** Accepted: Ignis is one optional advanced hunt that favours melee and magic, balanced by firearm-favoured encounters (flyers, the Ur-Ghast with traps).
3. **TaCZ multiplier 0.6.** Kept pending live encounter evidence; the stationary alpha.5 numbers (AK ~90 DPS vs iron sword ~10 at multiplier 1.0) are not balance evidence.
4. **Simply Swords uniques** were reachable from the first dungeon (weight 0.05 everywhere outside villages, hard pity 75 openings). 0.5.0 makes them late finds: weight 0.03, soft pity from 50 openings, hard pity 150, removed from early tables (simple dungeon, mineshaft, shipwrecks, ruins, temples, outposts, buried treasure) and favoured in late tables (End city, ancient city, bastion treasure, stronghold library, mansion). Ordinary and runic loot unchanged.
5. **Twilight uncrafting** cannot unmake Frost Tokens, Star Shards, gifts or laurels (tags added).
6. **Iron's ice spider patrols** stay disabled near settlements.

## Live evidence so far

- **Naga, tier-1 pistol** ([echoes-01](testing/echoes-01.json)): M1911, iron armour, assisted aim. Killed in 21 s with about 19 rounds; tester lost about one heart. About four times the melee damage rate with perfect aim; ammunition cost and real aim are the balancing factors. **Decision:** keep the 0.6 multiplier for now (the brief rules out removing firearm effectiveness); revisit .45 ACP and early-gun costs if unassisted players show the same gap.
- **Blue Skies foreign gear**: Blue Skies alone left imported pistols at about 71% while melee dropped to 30%; ADR-039 scales player bullets in its dimensions so a pistol shot is about 42% (roughly a native wooden sword). Native gear keeps its purpose; firearms remain usable.
- **Naga, tier-1 melee** ([echoes-01](testing/echoes-01.json), partial): iron longsword + iron armour, no healing, assisted aim. 28 hits / ~70 s took it to 23% health while the tester dropped to 1% (interrupted by an outside mode change). Tier 1 assignment confirmed; food, a raised shield or a partner are expected.

## Residual live tests (precise)

Run each in a disposable world, AI on, no invulnerability; record kit, perks, time to kill, ammunition/mana used, damage taken, deaths, phases and loot in `docs/testing/`.

- Complete Naga melee with an iron longsword and shield, plus an early magic encounter. Preserve the already completed assisted pistol run; repeat only for a materially different comparison.
- Knight Phantoms with a steel kit and with novice/mage spells.
- Blue Skies Summoner with native vs Overworld diamond sword; then magic in Everbright to review foreign-gear handling. Preserve the existing pistol penalty measurements.
- Wither with bullets: confirm hits land above half health and are refused while armoured (0.9.0 change); Ignis with melee only.
- Ender Dragon with a bow and with firearms.
