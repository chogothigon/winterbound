# WinterBound project status

Updated **2026-12-02**. Phase: **0.8.0-dev — The Christmas Edition** (feature freeze: presentation, correctness, acceptance). Acts V and VI passed singleplayer client acceptance on 2026-12-01. Version in [pack.json](../pack.json). The single current backlog is [RELEASE-READINESS.md](RELEASE-READINESS.md); this page summarises it. **Not ready for Beta.**

## Current state

- **Content (frozen):** 311 JARs, 356 quests / 23 chapters, seven skill trees, six-act campaign; Act VI gate **opened** (`actGates.christmas_reborn = 'open'`, still after `longest_night_survived`). Hearth Coins and Frost Tokens, Toy Workshop, Longest Night, Christmas Reborn, advent calendar and holiday activities.
- **Client acceptance (2026-12-01, Computer Use, singleplayer):** The Longest Night Story passed ([longest-night-02](testing/longest-night-02.json); victory played by the owner, recorded by the agent). Act VI passed in a disposable preview world ([christmas-reborn-02](testing/christmas-reborn-02.json)), as did the advent calendar, baskets and the single-player parts of building contests and Secret Santa.
- **Fixed from that run:** the advent timezone setting was always ignored (KubeJS JSON values are not JS strings); basket messages showed raw tag names.
- **Open gaps:** Corail Tombstone and vanilla advancements still credit Longest Night kills; Standard/Hard unrun; MCA onboarding offers desert/savanna starts; ChristmasPack redistribution rights unreviewed.
- **Presentation (2026-12-02, runtime-checked):** original title screen (wordmark, Christmas Edition ribbon, snowy-valley panorama, original splash text) via the `winterbound_title` pack above ChristmasPack; WinterBound-only loading tips ([presentation-01](testing/presentation-01.json), ADR-048).
- **Tests:** Test-ChristmasReborn 20, Test-Progression 23 + 47, Test-LongestNight 23, Test-Questbook 28; source and instance validators pass.
- **Deferred (ADR-017):** all dedicated-server and multiplayer runtime ([MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md)).

## Recommended next steps

1. Presentation: visual pass over all 23 questbook chapters; MCA onboarding text; settle ChristmasPack redistribution before a public release.
2. Corail Tombstone credit from event kills: accepted as minor for 0.9.0 ([exploit review](balance/exploits.md)); check the jar for a narrow knowledge event at the next instance session.
3. Standard/Hard Longest Night runs; a clean CurseForge export and first-launch test.

## Earlier milestone details

The sections below are kept for history; where they conflict with the summary above, the summary is current.

## Authority, platform and selection

Active branch `claude/project-thread-nhqvuo`; authorized public source: https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge or default-branch change. The repository is the authoritative project record.

Minecraft **1.20.1**, Forge **47.4.6**, Java **17**. **311 active JARs**, unchanged from 0.5.0; [inventory](../mods.current.json), [additions](inventory/additions.json) and [removals](inventory/removals.json) remain candidates, not an approved release lock. Seven optional skill trees, Toy Workshop, Hearth Coins/Frost Tokens and Twilight Forest/Everbright/Everdawn remain. No major mod was added for the event.

## Completed source work and decisions

- Persistent, voluntary Act V controller after Observatory, Winter Guard and twelve fragments. Separate definitions and logic; eight implemented community projects including the event; stable `longest_night_survived` milestone.
- Player-built Star Ward with explicit host/operator approval of isolated ground, recorded bounds/arrivals/stations, snow-aware ground/headroom checks and runtime revalidation. Production code never generates or resets terrain. Operator abandonment/site release support recovery.
- Story/Standard/Hard: five/six/seven waves, snapshot scaling, active caps 8/14/20 and respites. Active roster: vanilla zombies, husks, strays and armoured Rime Guards; Frost Herald is a configured stray captain. Unverified Twilight wolves/yetis and structured bosses are excluded.
- Medical regeneration, component repairs, meal resistance/saturation and lantern relighting consume real supplies for bounded benefits. No-op healing/repairs refuse supplies. Positive post-mitigation combat damage, defeats and Forge shield-block events support defence. Presence earns nothing.
- Ownership/attempt/checkpoint-generation markers, bounded active queries, containment and discard cleanup; arrow expiry/block-impact protection, conversion prevention and normal drop/XP suppression. Event mobs are excluded from natural-boss, fragment, firearm-task and skill credit. Safety bindings still need complete runtime acceptance.
- Schema-3 entitlements: permanent community lantern including late joiners, medal once ever, Frost Tokens once per difficulty (1/2/3), Hard trophy. Original textures. Independent world/inventory saves remain conservative pending/review transactions.
- **310 quests / 20 chapters**, including 23 Longest Night quests and useful preparation/support objectives. Stable IDs preserved; personal Dawn accepts any difficulty. [Christmas Reborn](../design/CHRISTMAS-REBORN-DESIGN.md) is a proposal, not implemented Act VI content.
- Thirty bounded fragment sources, sixteen classified noncombat after transitive quest-gate checks. Alchemist gold and End cities reclassified; Master Chef and Shepherd added. Extra unique discoveries after twelve provide +5 starting integrity each, capped at +25. Static route independence is not runtime completion of every activity.
- Natural boss evidence replaces attempted hits with positive post-mitigation damage: minimum min(20, 5% maximum health), hit within 60 seconds, nearby/eligible at death. No killing-blow fallback. Ordinary/multipart runtime regression remains open.

Accepted for client testing: [ADR-040/041](DECISIONS.md). Standard/Hard balance and all multiplayer behaviour are provisional.

## Client and server testing

Environment: Windows, Java 17, offline integrated singleplayer, one agent-controlled identity, disposable `WB-Dev-LongestNight`. Acts II-IV, equipment/resources and an isolated sky platform were prepared fixtures. No command marked event victory.

**Passed, limited runtime:** 8/8 startup and 14/14 server scripts load without KubeJS errors; confirmed site with four valid arrivals; one infirmary/workshop/mess and four lanterns registered; clickable Story preparation and voluntary start; first two waves cleared through real enemy breaches; strays damaged the tester; integrity/drain/respite UI worked; one precision mechanism consumed for +10 integrity and two repair points; one golden carrot consumed with regeneration and two medical points.

**Passed, scoped persistence:** saved during active wave three. Reload log and persisted data show `interrupted`, same `night3` attempt/Story/scale 1, checkpoint two, integrity 7, four support points and empty queue/live map. Actual resume and loaded enemy counts are unrun; an empty map alone does not prove cleanup.

**Corrected setup/implementation issues:** initial distant-platform fill ran before chunks loaded; retry built it. Snow layers originally failed arrival validation and are now accepted over solid ground. The copied tester had severe cold exposure and no campfire shelter; an ordinary shelter fixture is prepared but unrun.

**Static/logic:** 23 Longest Night scenarios; 23 progression scenarios plus 47 embedded ledger assertions; 28 quest/campaign fixtures; deterministic generators, source and instance checks. Actual registry evidence refreshed. Final handling edits after client activity are static-only; see [report](testing/longest-night-01.json).

**Runtime blocker:** Computer Use reported a physical Escape stop. The user clarified it was unintentional and authorized resumption, but the helper returned the same stop again. Further UI control was unavailable this turn. Last observed world state: paused/interrupted at checkpoint two. Full Story victory is **unrun**, never passed.

**Unrun:** complete Story playthrough with combat and all support actions; lantern/mess clicks; successful checkpoint resume; current failure/cleanup/cooldown/retry; live reward eligibility/replay/late join; arrow/conversion/drop/XP protections; no-op station refusals; full chapter visual review; ordinary/multipart post-damage boss tests; magic and intermediate/advanced live balance.

**Deferred, neither passed nor failed:** dedicated/headless, Linux/LXC, Proxmox and multiplayer runtime, claims, simultaneous actions, physical crash/rollback and group scaling ([acceptance](MULTIPLAYER-ACCEPTANCE.md), ADR-017). No server package rebuilt.

0.5.0 follow-ups retain their scoped passes: four chapter visual reviews; 13 recipes resolve; assisted M1911 Naga kill in 21 seconds/~19 rounds; Everbright firearm adjustment measured 7.0 to 4.1, Overworld unchanged; Create press sheets to springs. Do not repeat these solely because older lists said unrun. Melee Naga ended at 23% boss health/1% tester health after interruption, not victory. No global firearm nerf was added.

## Issues, outstanding work and access limits

Full Story acceptance is the current core gate; do not expand closely dependent Act VI content yet. Safety and multipart forwarding are not certified by static validation. Unloaded/obstructed sites interrupt instead of force-loading terrain. World and inventory saves are not atomic. Inherited FTB Chunks map NPE, JER and rendering/recipe warnings remain unresolved; no clean-log claim.

Carried demonstrations: Confectionery, slicer, two-station train, powered AE2 autocrafting, Ars spell/Starbuncle, Iron's wheel, toy assembly, lens automation, counted gifts/rituals and cross-discipline recipes. Preserve the press pass; validate a powered mixer with a native recipe before wrapping paper.

Worlds, raw logs, probes and **0.6 developer fixtures remain local**, excluded from Git and release overrides. The report records private evidence paths/hashes without identifiers. Remote reviewers cannot replay the client setup from a fresh clone; the repository is not yet an independently installable client export.

## Recommended next steps and implementation references

1. Recover Computer Use in a fresh turn; reload final source, remove the developer flag, verify the recorded wave-three resume and prepare ordinary warmth. Finish Story, all stations, failure/retry, rewards/replay, safety and chapter visual checks.
2. Record ordinary/multipart damage evidence and targeted combat/machine carry-overs, updating evidence and status after each verified batch.
3. After Act V acceptance, review and implement a small Christmas Reborn batch. Keep server/multiplayer tests deferred until feature completion.

[Definitions](../kubejs/server_scripts/60_longest_night_definitions.js), [controller](../kubejs/server_scripts/61_longest_night.js), [registration](../kubejs/startup_scripts/50_longest_night.js), [Forge hooks](../kubejs/startup_scripts/45_boss_damage.js), [campaign](../kubejs/server_scripts/25_campaign_definitions.js), [ledger](../kubejs/server_scripts/30_progression_ledger.js), [tasks](../kubejs/server_scripts/35_quest_tasks.js), [chapter](../questbook/chapters/v_longest_night.json), [spec](../questbook/specs/060-longest-night.mjs), [ID history](../questbook/id-history.json), [logic tests](../tools/Test-LongestNight.mjs), [overrides](../release-overrides.json), [combat](COMBAT-TIERS.md).
