# WinterBound project status

Updated **2026-12-01**. Phase: **0.4.0-dev, Rebuilding the North — framework and economy pilot implemented; skills/content expansion in progress**. Development candidate, not a release. [Current brief](../design/REBUILDING-THE-NORTH-BRIEF.md) governs this milestone; [handoff](HANDOFF.md) records operations.

## Authority, platform and selection

This repository is authoritative: branch `claude/project-thread-nhqvuo`, authorized public destination https://github.com/chogothigon/winterbound. `main` intentionally remains alpha.4 at `599cb2e`; do not merge development into it. Christmas, building, food, pets and community matter alongside optional engineering, magic and combat for 5–10 friends.

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **311 active JARs**: original301 +23 additions −13 quarantined originals. [Current inventory](../mods.current.json), [additions](inventory/additions.json), [removals](inventory/removals.json) record bytes/provenance; these are candidates, not an approved release lock. Create6.0.8, Confectionery1.1.0, Slice & Dice3.6.0, Rails1.7.3, AE2 15.4.12/GuideME20.1.15 remain. TaCZ1.2.0-hotfix, Better Combat1.9.0, Simply Swords1.70.2, Epic Knights10.15, Ars4.12.7 and Iron's Spells3.16.4 form the accepted testing foundation. Just Enough Guns is quarantined. Default Skill Trees remains inert. **Lightman's Currency 1.20.1-2.3.0.6 is installed**, with scoped client shop/coin/persistence evidence. Pufferfish Skills remains privately staged, not installed.

## Completed work and decisions

- Previous foundation: Overworld winter, mild-lowland Cold Sweat candidate, terrain and Twilight Forest/Blue Skies roster, settlement protection/keymap, Create/TaCZ/Ars integrations, original theme, independent shared campaign and64 original quests.
- Hardening: every existing quest/task/reward/group/chapter ID preserved; explicit ownership/retirement history and larger allocations for new chapters. Shared validator reads campaign definitions, validates mirrors/dependencies/cycles/rewards, unavailable registry references and obsolete generated outputs.
- Ledger schema3: explicit project selection, understandable automatic fallback, refusal before consuming ambiguous goods; shared pending path for contracts/milestones, immutable reward snapshots, monotonic contract windows/replay protection. Full inventory leaves rewards pending. Creative, spectator, fake-player and marked developer activity cannot earn production rewards/credit.
- Ritual tutorial honestly proves observation. A new mastery task requires activating a brazier the player placed; only that task can award the sorcery accomplishment. Continuous radius scans removed. **73 quests/13 chapters** now; the150–180-quest milestone expansion is unfinished.
- Logic/validator tests enter CI; CI no longer routinely rebuilds experimental server packages. Historical server tooling/evidence preserved.

[ADR-026](DECISIONS.md) records acceptance. Community quests mirror world state without duplicate quest rewards. UUID-keyed ledger accomplishments survive quest resets/team changes. Ordinary crafting, food, decoration and participation stay accessible. Pending rewards do **not** make inventory/world saves atomic. Interrupted `delivering`/`review` entitlements require an operator inventory audit before reconciliation; no automatic retry/refund is claimed. Legacy unverified waiting accomplishments migrate to review. Initial money must stay low-value and bounded.

## Testing and known issues

[Hardening report](testing/rebuilding-framework-01.json): **passed scoped integrated-client tests**, agent-observed with this instance via offline developer launcher, not CurseForge UI. Java17/Forge47.4.6, KubeJS2001.6.5-build.26/Rhino2001.2.3-build.10. Full-inventory contract queued, later delivered once, duplicate refused. Last Hearth300, Market150, Bakery28; ambiguous goods retained, capped fallback and explicit refusal correct. Normal save/reopen retained totals, contract history and pending reward; freeing a slot delivered4 lanterns once. **33 embedded assertions +16 ledger scenarios +20 validator fixtures pass**. Static checks are not runtime certification.

Actual client registries now validate items, advancements, entities, dimensions, biomes and stats. Item-tag enumeration hits a Java17/Rhino access boundary; tags retain syntax checks. Public [registry evidence](../questbook/registry-evidence.json) contains authored references only; full dumps, worlds, player snapshots and raw logs remain local. Remote reviewers can rerun logic checks but cannot independently reproduce runtime observations from a fresh clone alone.

**Unrun for changed code:** own-brazier activation/proof/mastery task, live spectator/fake-player checks, interrupted physical-save tests. **Deferred:** all dedicated/headless/Linux/LXC/two-client/multiplayer runtime (ADR-017); historical alpha.4 server evidence does not certify current versions.

Inherited/open: Epic Knights tin/silver/bronze sourcing; extended winter comfort/travel/food balance; live boss balance; full questbook visual review. FTB Chunks background null-state map exception is caught/logged, latest map classes unchanged, JourneyMap retained. JER skips two modded-profession entries missing a POI (likely MCA), **not the superseded Supplementaries diagnosis**. Existing smithing/loot/model warnings remain. Mods rewrite authored text line endings on launch; normalized hashes handle that.

## Outstanding work and recommended sequence

1. Economy follow-up: review the new market chapter/lang in game and exercise wallet/bank/exchange/auction/repair interfaces; separate-player behavior stays deferred.
2. Pufferfish Skills: quarantine inert Default Skill Trees with exact recovery record; Farmer/Builder relevant XP, supported perks, respec/persistence before further roles.
3. Expand specializations and new storage/wildlife/market paths toward150–180 meaningful quests; original manual/automated festive manufacturing; multi-role Northern Railway. No finale/advent calendar yet.
4. Working Confectionery, valid slicer, two-station train, powered AE2, Ars/Starbuncle/Iron's/shield demos, linked into Field Guide; precise residual manual checks where needed. Optional interaction limits must not halt independent work.
5. Integrated-client quest/task/recipe/regression and representative AI-on encounters; logical reviewed commits/pushes on existing branch. All worlds disposable, no routine full backups. No user action currently required.

## Implementation and historical evidence

[Quest source](../questbook/README.md), [ID history](../questbook/id-history.json), [builder](../tools/Build-Questbook.mjs), [validator](../tools/lib/quest-validation.mjs), [campaign](../kubejs/server_scripts/25_campaign_definitions.js), [ledger](../kubejs/server_scripts/30_progression_ledger.js), [tasks](../kubejs/server_scripts/35_quest_tasks.js), [fixtures](../tools/demos/m4_framework.mcfunction), [overrides](../release-overrides.json).

[Winter](testing/winter-01.json), [alpha.5](testing/alpha5-01.json), [progression](testing/progression-02.json), [questbook](testing/questbook-01.json), [storage user checkpoint](M2-ENGINEERING-CHECKPOINT.md), [historical server](testing/server-01.json), [multiplayer acceptance](MULTIPLAYER-ACCEPTANCE.md).

## Economy pilot update — 2026-12-01

[Economy evidence](testing/economy-01.json) passes integrated-client owner/noncreative finite-stock setup, actual GUI payment/purchase, seller-side trade, stock exhaustion, coin2 pending/full-inventory/duplicate delivery and normal save/reopen. Shop ownership, bread0/planks16,12-copper balance and coin2/entitlement history persisted. **One identity self-shop**, not multiplayer certification. Seven bounded contracts pay2–6 copper, maximum12 per game day plus10 per seven-day window. Native LC denominations are named Hearth Coins; no quest prints repeatable money. [Economy implementation](ECONOMY-PLAN.md) records restricted mint/melt/loot/interest/calendar sources and optional sinks. New auction5%+1HC destruction settings, wallet/bank/exchange, current quest visual/lang and exhaustive loot generation remain unrun. New7-quest market branch +1 Field Guide payment tutorial are source/registry validated; in-game review is next. Automated ledger scenarios now17 +33 embedded assertions. [Config](../config/lightmanscurrency-common.txt), [server config](../config/lightmanscurrency-server.txt), [market source](../questbook/chapters/o_craft_market.json), [demo](../tools/demos/m4_market.mcfunction).
