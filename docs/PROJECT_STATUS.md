# WinterBound project status

Updated **2026-12-01**. Phase: **0.4.0-dev, Rebuilding the North — content milestone substantially implemented; demonstrations and some live checks remain open**. Development candidate, not a release. [Current brief](../design/REBUILDING-THE-NORTH-BRIEF.md) governs this milestone; [handoff](HANDOFF.md) records operations.

## Authority, platform and selection

This repository is authoritative: branch `claude/project-thread-nhqvuo`, authorized public destination https://github.com/chogothigon/winterbound. `main` intentionally remains alpha.4 at `599cb2e`; do not merge development into it.

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **311 active JARs**: original 301 + 24 additions − 14 quarantined originals. [Current inventory](../mods.current.json), [additions](inventory/additions.json), [removals](inventory/removals.json) record bytes and provenance; these are candidates, not an approved release lock.

Changes this milestone: **Lightman's Currency 1.20.1-2.3.0.6** (economy pilot) and **Pufferfish's Skills 0.19.2** (CF9101387, Modrinth SHA verified) installed; **Default Skill Trees 1.1** quarantined (`.winterbound/quarantine/m4-skills-01/`). Create 6.0.8, Confectionery 1.1.0, Slice & Dice 3.6.0, Steam 'n' Rails 1.7.3, AE2 15.4.12, TaCZ 1.2.0-hotfix, Better Combat 1.9.0, Simply Swords 1.70.2, Epic Knights 10.15, Ars Nouveau 4.12.7 and Iron's Spells 3.16.4 remain.

## Completed work (accepted decisions in [DECISIONS](DECISIONS.md))

- **Framework (ADR-026):** scalable stable quest IDs with ownership history and retirement; ledger schema 3 with explicit routing, pending rewards, eligibility gates. Unchanged this batch except the contract budget below.
- **Economy (ADR-027 + follow-up):** Hearth Coins on Lightman's Currency; minting, melting, mob/chest coin loot, villager coin trades, seasonal login rewards and bank interest stay off (re-verified in config). New: at most **two daily contracts per player per game day** (at most about 6 HC per 20-minute game day, plus 10 HC per seven game days from weekly contracts, 15 once the railway freight contract opens) and a **copper-coin patronage route** on the Winter Market and Northern Railway that destroys coins (1 point per coin, 30 per day). Auction fee 5% plus 1 HC submit fee, destroyed rather than taxed.
- **Skills (ADR-028):** seven original optional trees (Farmer & Chef, Builder, Engineer, Explorer, Warrior, Gunsmith, Magician), each with eight small perks, activity-specific experience and free respec. No experience from placing or breaking blocks.
- **Toy Workshop (ADR-029):** original items and textures (toy parts, clockwork spring, wrapping paper, ribbon, Nutcracker Soldier, Wind-up Toy Train, Plush Bear, Wrapped Gift, Railway Crew Ration); manual recipes for everything and an optional Create route (saw, press, mixer, mechanical crafter, sequenced assembly). Gifts record their wrapper; giving counts when another player unwraps or a villager receives one (one per villager per day).
- **Northern Railway (ADR-031):** active project, requires Market and Bakery; routes for railway parts, station building, crew food, lighting, arcane supplies and coins; milestones `northern_railway_surveyed` (250) and stable `northern_railway_connected` (600); connection unlocks a weekly freight contract. The future Observatory now requires the railway, preparing Echoes of the Star.
- **Questbook (ADR-032):** **183 quests in 15 chapters** (was 73/13). New chapters: Storage & Logistics (11, AE2 optional) and Wildlife & Companions (11). Deeper Christmas Spirit (19), Hearth (18), Architecture (15), Engineering (22), Sorcery (18), Steel (12), Powder (12), Winter Survival (8), community (8), Field Guide (6), Expeditions (6). Gift Giver now uses real gift evidence; new tasks for shield blocks, train rides and contract deliveries. Developer-facing text removed from player quests.
- **Corrections:** ritual cooldown uses world game time with a session-local throttle; placed-brazier ownership is world data and removed when a brazier is broken; Epic Knights tin/bronze/silver tiers (no source metals) removed and hidden (ADR-030).
- **Tooling:** `tools/Add-Quests.mjs` (append quests with allocated, registered IDs), `tools/Build-Skills.mjs`, `tools/Build-Textures.mjs`; the validator also checks skill/texture generators, unescaped `&` and dependency lines crossing nodes. The input harness gained right-click and shift-click steps.

## Testing (passed / failed / unrun)

All runtime evidence is **integrated singleplayer**, agent-observed, offline developer launcher, disposable world `WB-Dev-M4-Hardening`.

- [skills-01](testing/skills-01.json) **passed (limited):** harvest/craft/explore XP, mature-only crops, perk unlock and effects (reach, fall damage), free respec, save plus full restart.
- [rebuilding-north-01](testing/rebuilding-north-01.json) **passed (limited):** item textures, gift wrapping, MCA villager gifting and daily limit, JEI Create toy routes, shield-block task (blocked vs unblocked), hidden Epic Knights tiers, questbook regeneration and render, railway locked state.
- **Logic tests:** `Test-Progression` 20 scenarios + 33 embedded assertions (adds railway opening/routes/milestones, daily budget, gift proof); `Test-Questbook` 21 fixtures; `validate.mjs` passes.
- **Failed then fixed during testing:** Rhino loop redeclaration in the toy script; MCA villagers intercepting the gift (moved to the specific-interaction event); Forge shield event never firing (replaced by attack-event check); two chapter titles with `&`; dependency lines crossing nodes.
- **Unrun:** player-to-player gift credit, train-ride task, Create machine execution of toy routes, freight after a real connection, Engineer/Warrior/Gunsmith/Magician XP in live play, Ars/Iron's mana perks, most new quest completions from real play, wallet/bank/exchange/auction screens, own-brazier activation. **Deferred (ADR-017):** all dedicated, Linux/LXC and multiplayer runtime; see [multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md).

## Known issues

- Farmer's Delight cooking-pot output and Create machine crafting give no craft experience (no vanilla crafting event); eating meals still does.
- Accomplishments for Engineering (chocolate bar) and Steel (steel ingot plus a kill) still accept item possession, which could be traded; Sorcery and Gift Giver now need recorded activity.
- Pufferfish attribute values read NaN in `/attribute get` (display only).
- Inherited: extended winter balance, live boss balance, FTB Chunks map null-state exception (caught), JER skipped professions, smithing/loot/model warnings. Mods rewrite config line endings on launch; normalized before commits.

## Outstanding work toward closing 0.4.0

1. Demonstrations still missing as tutorials: Confectionery line, Slice & Dice, a two-station train, a powered AE2 network with autocrafting, Ars spell construction and Starbuncle, Iron's spell wheel.
2. Live checks listed under Unrun, especially the train-ride task and railway/freight in game.
3. In-game visual pass over every chapter after the final layout fixes.

## Implementation references

[Quest source](../questbook/README.md), [ID history](../questbook/id-history.json), [builder](../tools/Build-Questbook.mjs), [quest adder](../tools/Add-Quests.mjs), [validator](../tools/lib/quest-validation.mjs), [campaign](../kubejs/server_scripts/25_campaign_definitions.js), [ledger](../kubejs/server_scripts/30_progression_ledger.js), [tasks](../kubejs/server_scripts/35_quest_tasks.js), [skills](../kubejs/server_scripts/40_skills.js) + [tree generator](../tools/Build-Skills.mjs), [toy workshop](../kubejs/server_scripts/45_toy_workshop.js) + [items](../kubejs/startup_scripts/20_toy_workshop.js) + [textures](../tools/Build-Textures.mjs), [curation](../kubejs/server_scripts/50_curation.js), [overrides](../release-overrides.json). Historical evidence in `docs/testing/` does not certify later versions.
