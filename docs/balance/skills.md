# Skills review (0.9.0)

Status: **static review.** The skill data was regenerated with `tools/Build-Skills.mjs` (`--check` passes). Nothing has been checked in game yet.

## Curves

Each of the seven trees has 8 perks at one point each. A point costs `min(40 + 25 × level, 300)` experience (explorer: `min(30 + 15 × level, 200)`), so a full tree costs **1,020 XP** (explorer 660). The cap of 300 is never reached with 8 perks. Curves are unchanged; the work went into sources.

| Tree | Source (per event) | Events for a full tree |
|---|---|---|
| Farmer | mature harvest 1, cooking 1, crafting a meal 4, eating a meal 3 | about 1,000 harvests, or about 150 meals made and eaten |
| Builder | crafting or firing a building material 1 (per craft) | about 1,000 crafts |
| Engineer | crafting a Create component 2 | about 510 crafts |
| Explorer | each new 128 × 128 region 5 | 132 regions |
| Warrior | hostile kill, 1 + max health / 10 (max 25) | about 340 zombie-grade kills |
| Gunsmith | hostile firearm kill 3 | about 340 kills |
| Magician | spell cast 2 | 510 casts, at least 7 game days |

## Exploits fixed

- **Gunsmith had no farming limit.** The tree's description promised one, but firearm kills skipped the per-area check, so a mob farm plus a gun gave unlimited experience. Firearm and melee kills now share the limit of 12 kills per player per chunk per five minutes.
- **Magician could be maxed in about half an hour** by repeating the cheapest spell (one grant every 3 seconds). Now one grant every 10 seconds, at most 150 XP per player per game day.

Already in place: crafting by automation (deployers, mechanical crafters and other fake players), creative, spectator and developer actors earn nothing. Longest Night enemies give no experience. Explorer regions count once and are capped at 8,000. Placing and breaking blocks never gives experience.

Reviewed and accepted: shift-crafting earns per craft, not per item. Builder and engineer recipes have no reversible craft loops in the tagged lists.

## Cumulative bonuses (every tree maxed)

| Bonus | Sources | Total |
|---|---|---|
| Block reach | builder 1.5, engineer 0.5 (was 1.0), farmer 0.25 (was 0.5) | **+2.25 blocks** (was +3.0) |
| Movement speed | builder 4%, explorer 4%, gunsmith 3% | +11% |
| Sprint speed | farmer 3%, explorer 6%, gunsmith 3% | +12% |
| Fall damage reduction | builder 20%, engineer 10%, explorer 10% | 40% |
| Knockback resistance | engineer, explorer, warrior, gunsmith 5% each | 20% |
| Armour | engineer 1, warrior 2, gunsmith 1 (+1 toughness) | +4 |
| Melee damage | warrior | +6% |
| Healing received | farmer 5%, warrior 5% | +10% |

Maxing every tree takes about 7,000 XP spread over every play style, so this describes a long campaign veteran. Block reach was the only total large enough to change how the game feels (a 4.5-block reach becoming 7.5). It is trimmed by lowering the farmer and engineer reach perks. Perk IDs are unchanged, so players who already took them keep them at the new value. No combat perk exceeds 6% in total, which leaves combat tiers to gear (see [COMBAT-TIERS](../COMBAT-TIERS.md)).
