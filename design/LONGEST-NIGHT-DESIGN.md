# The Longest Night — original design proposal

Written 2026-12-01 at the end of 0.5.0 Echoes of the Star. Historical proposal, subsequently approved subject to refinements. The [0.6 milestone brief](LONGEST-NIGHT-BRIEF.md), ADR-040/041 and [project status](../docs/PROJECT_STATUS.md) supersede implementation assumptions below; revival, machine destruction and structured bosses were not adopted.

## Purpose

The Endless Winter's climax: a cooperative night in which the shadow that broke the Northern Star tries to reach the settlement, and every kind of player has a station to hold. It is the bridge to Act VI (Christmas Reborn: workshop, festival and the restored star).

## How Act IV leads here

| Act IV result | Effect on the Longest Night |
|---|---|
| `northern_observatory_built` | The Observatory forecasts the night: players get a warning several game days ahead and can choose when to start it (an operator or a vote at the Observatory, never a random strike). |
| `winter_guard_ready` | Opens the event. Its routes become the event's starting supplies: arms stock the armoury, healing fills the infirmary, provisions the mess hall, warmth the shelters, fortification the walls. |
| `star_fragments_found` (12) | The fragments form the Star Ward, the event's objective: keep the ward lit until dawn. Extra fragments beyond 12 strengthen it (fewer waves or longer grace). |

## Place, not settlements

The event happens at a **controlled event location**: a generated or prebuilt "Star Ward" site near the Observatory (a fixed structure the community can decorate), not inside anyone's home. Mobs spawn only from marked portals around the site, never in claims, and never break blocks. No settlement can be damaged or lost.

## Stations (every role matters)

| Station | Who | What they do |
|---|---|---|
| Wall and gate | Defenders (melee, shields) | Hold the gate against the main waves; shield blocks and kills are counted. |
| Towers | Ranged and magic support | Clear flyers and casters; firearms and spells both count; each wave includes foes resistant to one style so no style dominates. |
| Infirmary | Healers | Heal and revive downed defenders (Iron's/Ars healing, potions, bandage-style items); heals given are counted. |
| Workshop | Engineers | Keep Create-powered lights, gates and ammunition presses running; machines fail during the night and must be repaired. |
| Mess hall | Cooks and suppliers | Serve warm meals that give stamina and cold resistance buffs; each served meal is counted. |
| Shelters and lights | Builders | Repair barricades and relight lanterns the darkness snuffs out. |
| Lantern bearers | Casual players | Carry light between stations, ring the bells at each wave, hand out gifts that cheer (small regeneration). |

## Shape of the night

1. **Dusk**: preparation window; stations show what is missing.
2. **Waves** (5–7): established encounters, not new bosses: Twilight wraiths, ice spiders, strays, frost spirits; one mid-night mini-boss chosen from bosses the group has already met (e.g. the Alpha Yeti); the last wave a shadow of the Snow Queen if (and only if) the group recovered her fragment, otherwise a different finale.
3. **Dawn**: the Star Ward holds. Rewards go to everyone who took part in any station, through ledger entitlements.

Difficulty scales with the number of online participants and chosen difficulty (Story, Standard, Hard), recorded at start.

## Failure and recovery

- Failure means the Star Ward dims: the night ends at dawn anyway. Nothing is destroyed and no fragment is lost.
- The community may retry after a cooldown of a few game days. Supplies spent are partially refunded.
- Progress is checkpointed per wave in the ledger; a crash or restart resumes at the last completed wave or offers a clean restart.

## Rewards

A shared milestone (`longest_night_survived`, stable) opens Act VI. Personal recognition through Frost Tokens and a commemorative Lantern of the Longest Night; station counts appear on a scoreboard but never gate rewards.

## Implementation notes for 0.6.0

- Reuse the schema-3 ledger (event state, wave checkpoint, participants), boss participation records and the eligibility gate.
- Event controller in KubeJS with a fixed arena region; spawn only through scripted portals; disable block griefing for spawned mobs.
- Singleplayer prototype first (a single player can solo Story difficulty); multiplayer scaling, simultaneous stations and disconnect handling go to the deferred server phase ([acceptance list](../docs/MULTIPLAYER-ACCEPTANCE.md)).
- Not in 0.6.0 unless approved: real-world advent calendar, Christmas Festival, Northern Star finale.
