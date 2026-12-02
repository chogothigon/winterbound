# WinterBound balance brief (0.9.0)

The design reference for difficulty and progression. Numbers live in the linked balance records under `docs/balance/`. This brief says what each number is for. Nothing here is a measured playtime: where hours appear, they come from the [campaign model](../docs/balance/campaign-simulation.md) and its stated assumptions.

## Principles

1. **Every role is optional.** No community project, act gate or reward needs a particular mod, specialisation or boss. A group without engineers, mages, fighters or explorers can still finish the campaign, just by other routes.
2. **Effort, not item count.** A contribution is worth what it costs to make ([contribution values](../docs/balance/contribution-values.md)). One kind of help can only fill part of a project.
3. **Groups scale by profile, not by guesswork.** The host picks solo, small, standard or large. Goals, fragment needs and the Longest Night follow the group's size, and changing the profile never takes anything away.
4. **No global difficulty knobs.** No enemy health multiplier and no blanket damage changes. Difficulty comes from encounter choice, the mod's own tiers and the event's scaling.
5. **Scarcity where it matters.** Coins are small, capped and optional. Frost Tokens are one per source per player, ever.
6. **Evidence labels.** Each change is marked static-validated, runtime-tested (singleplayer client) or experimental. Singleplayer results never stand in for multiplayer balance.

## Progression tiers

| Tier | Player can... | Typical systems | Campaign stage |
|---|---|---|---|
| **Settlement** | survive the cold, eat well, build a shelter | vanilla, Cold Sweat, Farmer's Delight, wool and leather, wooden and stone tools, bows | Acts I-II: A Cold Beginning, the Last Hearth |
| **Apprentice** | run a first press, cook meals in bulk, cast novice spells, travel by rail | Create (press, mixer), Ars Nouveau basics, Iron's novice books, frontier firearms, iron and steel melee (Epic Knights), first Hearth Coin contracts | Act III: Market, Bakery, Railway |
| **Specialist** | master one role and trade its output | brass-age Create, AE2 storage, Ars rituals, Iron's mage books, workshop firearms, Simply Swords, Twilight Forest guardians, early Blue Skies | Act IV: Observatory, Guard, Star Fragments |
| **Expert** | automate, raid dangerous places, hold the Longest Night on Standard | AE2 autocrafting, late Create, heavy firearms, archmage spells, Twilight late bosses, Blue Skies bosses, Cataclysm mid-bosses | Act V: the Longest Night; Act VI: Christmas Reborn |
| **Legendary** | optional mastery and the hardest fights | Cataclysm legendary bosses, the Wither and the Ender Dragon, Hard nights, full skill trees | after the campaign; never required |

Combat placement for each boss is in [COMBAT-TIERS](../docs/COMBAT-TIERS.md). Firearm tiers follow Create tiers ([engineering and firearms audit](../docs/balance/engineering-and-firearms.md)).

## System audit summary (0.9.0)

| System | Role in balance | 0.9.0 decision |
|---|---|---|
| Vanilla | baseline materials and mobs | unchanged |
| Create | manufacturing backbone, firearm gates | unchanged; part values set by effort |
| AE2 | storage and autocrafting at Specialist and above | no gates; cannot contribute or earn skills through fake players |
| Ars Nouveau / Iron's Spells | magic routes, healing, alternative mechanism recipe | cast experience limited |
| Better Combat, Simply Swords, Epic Knights | melee styles | Simply Swords uniques stay late finds (0.5.0); no damage changes |
| TaCZ | firearms | 0.6 multiplier and the Blue Skies penalty kept; the Wither's armoured phase now refuses bullets |
| Twilight Forest / Blue Skies | expedition tiers and fragment sources | the mods' own progression locks kept |
| Cataclysm | Expert and Legendary hunts | optional; Frost Tokens only |
| Skills (Pufferfish) | small personal perks | two experience exploits closed; reach trimmed |
| Hearth Coins | optional trade | contract income capped at 18 per player per seven game days |
| Frost Tokens | scarce recognition | unchanged |
| Community projects | shared campaign | effort values, route shares, profiles, Standard total 29,000 |
| Christmas manufacturing | Act VI goods | valued by effort (gifts 24, trees 24, toys 16) |
| The Longest Night | the cooperative climax | scales from 1 to 10 players; the Herald calls an escort |

## Targets that still need measurement

- Real delivery rates (effort points per player-hour) for each role, to replace the model's three assumed bands.
- Wall-clock duration of each Longest Night difficulty for one player. Targets: Story 5-10 min, Standard 20-35, Hard 30-50.
- Time-to-kill for the residual boss list in COMBAT-TIERS.
- Any multiplayer figure. These wait for the multiplayer milestone.
