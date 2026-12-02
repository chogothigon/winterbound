# WinterBound project status

Updated **2026-12-02**. Phase: **0.7.0-dev — Christmas Reborn, static-validated content candidate behind a preview gate**. The Longest Night (0.6.0) full Story acceptance is **still outstanding**; Computer Use was unavailable in the 0.7.0 session, so no new live playthrough was attempted and none is claimed.

## 0.7.0 summary (2026-12-02)

- **Accepted for client testing:** ADR-042 (Act VI structure), ADR-043 (preview gate), ADR-044 (holiday activities). [Brief](../design/CHRISTMAS-REBORN-BRIEF.md). Proposal only: [presentation brief](../design/PRESENTATION-BRIEF.md).
- **Act VI:** Santa's Workshop (goal 900, nine routes, `santas_workshop_tooled` 400 and `santas_workshop_restored` 900), Christmas Festival preparation (goal 900, eight routes, `christmas_festival_ready`), event project `festival_celebration` (`christmas_festival_celebrated`, host-started at a confirmed festival square), event project `northern_star` (`northern_star_restored`, host-begun ceremony at the Star Ward that reads applied fragments and consumes nothing). Implementation: [definitions](../kubejs/server_scripts/25_campaign_definitions.js), [Act VI runtime](../kubejs/server_scripts/70_christmas_reborn.js), [items/blocks](../kubejs/startup_scripts/60_christmas_reborn.js), [tasks](../kubejs/server_scripts/74_reborn_tasks.js).
- **Preview gate:** `actGates.christmas_reborn = 'preview'`; Act VI stays closed in ordinary worlds until Act V passes acceptance. Test worlds opt in with `/winterbound campaign preview christmas_reborn on`.
- **Holidays:** [advent calendar, Secret Santa, snowball rounds, building contests, food baskets](../kubejs/server_scripts/72_holidays.js); advent config in [config/winterbound/advent.json](../config/winterbound/advent.json).
- **Content:** twelve original items/blocks (textures from [tools/Build-Textures.mjs](../tools/Build-Textures.mjs)); 46 new quests in Christmas Reborn (24), Christmas Traditions (12) and Beyond the Star (10): **356 quests / 23 chapters** ([spec](../questbook/specs/070-christmas-reborn.mjs)). 311 JARs unchanged.
- **Tests:** [Test-ChristmasReborn](../tools/Test-ChristmasReborn.mjs) 16 scenarios pass; Test-Progression 23 + 47, Test-LongestNight 23 and Test-Questbook pass. **Unrun:** every Act VI and holiday interaction in a live client; visual review of the new chapters and textures. **Deferred:** all multiplayer behaviour ([acceptance list](MULTIPLAYER-ACCEPTANCE.md)).
- **Client load (2026-12-02):** [christmas-reborn-01](testing/christmas-reborn-01.json): all 9 startup and 19 server scripts load cleanly; registry dump confirms the twelve new items; quests generated. The first load also exposed a **runtime error in the committed 0.6.0 night definitions check** (a Rhino `const` inside `try` in `61_longest_night.js` made the definitions report as invalid); fixed and reloaded cleanly. Its effect on the earlier partial Act V evidence should be considered when the Story run resumes.
- **Blockers:** (1) Computer Use not available, so the Longest Night Story run, failure/retry and safety checks remain open. (2) Resolved: the user closed the old client and the registry dump ran.
- **Not done this session:** the carried-over machine and magic demonstrations, live balance checks and Frost Herald presentation changes (all depend on client access).

The 0.6.0 status below remains accurate for Act V.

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
