# WinterBound — 0.6.0: The Longest Night (milestone brief)

Written 2026-12-01 from the creative director's 0.6.0 instructions; refines the approved [design proposal](LONGEST-NIGHT-DESIGN.md). Continues 0.5.0-dev on `claude/project-thread-nhqvuo`; `main` stays at alpha.4. Standing rules from [AGENTS](../AGENTS.md) apply (integrated singleplayer testing, multiplayer deferred, stable IDs, logical commits).

## Objective

The Longest Night is the cooperative climax of the Endless Winter: the settlement defends a Star Ward through one night of waves, and every role has a station that changes the outcome. Story difficulty is solo-capable and the immediate test target. Victory records the stable shared milestone `longest_night_survived` and opens Christmas Reborn. Target about 310–330 quests (279 today) without filler.

## Approach chosen for reliability

- **Player-built site with registered stations** instead of a generated structure. Players place an original **Star Ward** core and craft station blocks (Infirmary, Workshop, Mess Hall, Ward Lanterns) and decorate around them. An operator (or the singleplayer host) confirms the site after the controller reports what is inside the arena radius; claims cannot be checked reliably, so confirmation is the explicit approval. The event never places, breaks or replaces any block except swapping its own Ward Lanterns between lit and snuffed states. No terrain is generated or reset.
- **Controller in KubeJS:** definitions (`60_longest_night_definitions.js`) separate from runtime logic (`61_longest_night.js`); state in world data, separate from but reporting to the schema-3 ledger (shared milestone through a `kind: 'event'` project; personal rewards as once-per-key entitlements).
- **States:** locked → available → preparing → active ⇄ between waves → completed; active/between → failed (cooldown) or interrupted (save/quit, everyone left) → recoverable from the last completed wave. Exactly one attempt at a time, each with a stable attempt ID.
- **Prerequisites:** `northern_observatory_built`, `winter_guard_ready`, `star_fragments_found`. Activation is never automatic: a participant chooses difficulty at the core (clickable chat options) and starts the night.

## Event design

| | Story | Standard | Hard |
|---|---|---|---|
| Waves | 5 | 6 | 7 |
| Ward integrity | 100 (+5 per extra fragment, max +25) | 100 (+bonus) | 80 (+bonus) |
| Max active enemies | 8 | 14 | 20 |
| Break between waves | 45 s | 30 s | 20 s |
| Retry cooldown after failure | 2 game minutes | 5 | 10 |
| First-victory Frost Tokens | 1 | 2 | 3 (+ Star Ward Trophy) |

- **Enemies:** vanilla zombies, husks, strays and armoured husk Rime Guards. Unverified Twilight wolf/yeti behaviour is excluded from the active roster; no modded terrain attacks or explosions are used. All spawn tagged with ownership, attempt and checkpoint-generation markers, persistent, with empty loot tables, no zombie reinforcements, helmets against daylight burning, and only at the site's arrival points. A one-second check returns wanderers, turns arrivals at the core into ward damage, and discards stale-generation mobs (also on load). **Finale: the Frost Herald**, a configured stray captain with escorts; natural bosses are excluded because summoning them outside their structures is unverified.
- **Stations:** Infirmary (medicine: regeneration for everyone at the ward), Workshop (parts and stone: bounded ward repair), Mess Hall (meals and warm drinks: saturation and resistance), Ward Lanterns (snuffed each wave; snuffed lanterns drain the ward; relighting restores it), defence (positive post-mitigation damage, event enemy defeats and Forge shield-block events). Station credit requires the active event or respite, a consumed supply and a useful benefit. Repairs at capacity and healing at full health refuse supplies. Per-wave action caps and timed service limits apply.
- **Participation:** points per player per attempt by role; a personal reward needs at least 6 points (standing nearby earns nothing). Late arrivals and role changes count; reconnects keep their record.
- **Rewards:** shared milestone (Lantern of the Longest Night for everyone, late joiners included). Personal once-ever Night Watch Medal plus once-per-difficulty Frost Tokens; Hard adds the Star Ward Trophy. Replays give no further rewards.
- **Integrity effects:** extra fragments beyond 12 give a bounded starting-integrity bonus; nothing else changes.

## Integrity fixes from the 0.5.0 review

- Fragment sources reclassified from the real dependency graph (Alchemy needs the Alchemist; End cities need the dragon defeated): validator now derives combat gating from quest dependencies. Two settlement sources added (Master Chef, Shepherd of the North): 30 sources, 16 noncombat.
- Boss participation now uses **positive post-mitigation damage evidence** (Forge LivingDamageEvent, after immunities, armour and absorption; later event cancellation is not transactionally observed): a player needs at least 5% of the boss's health or 20 damage, last hit within 60 s of death, and to be in range. Event-tagged mobs never give boss, fragment, token, firearm or Warrior credit.

## Also in scope

Questbook chapter for the night (23 quests) plus festive and preparation quests; [Christmas Reborn design](CHRISTMAS-REBORN-DESIGN.md); balance and demonstration carry-overs as time allows. Out of scope: Act VI implementation, advent calendar, festival.
