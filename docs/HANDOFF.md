# WinterBound handoff — 2026-12-24 (0.10.0-beta.2)

State: beta.2 is built for the owner's CurseForge upload: [releases/0.10.0-beta.2.md](releases/0.10.0-beta.2.md). It adds the Star Ward arena, the Shards rework and the Commission fixes to beta.1; the mods are unchanged. `isDedicated()` is the spelling Rhino resolves (owner's client log), so the replacement suggested in the beta.1 handoff below must **not** be made.

First thing next session: read the logs of the owner's beta.2 profile for ERROR lines and `[WinterBound arena]` lines, and record Star Ward sections B-C, Commission C2-C13 and the Shards checklist when the owner reports them.

# WinterBound handoff — 2026-12-06 (Batch G, 0.10.0-beta.1)

State: Batch G started (ADR-066). The repository and development instance is the CurseForge profile folder `WinterBoundOG` (renamed from `WinterBound`); a fresh `WinterBound` profile beside it is an rc4 import that the owner created, not the repo. Beta.1 = rc4 content + server package + version marker. Release record with hashes: [releases/0.10.0-beta.1.md](releases/0.10.0-beta.1.md). The server bundle installer was exercised on Windows only (`.winterbound/server-test/beta1/`, gitignored, with a 922 MB download cache); no server has booted this selection yet.

First thing next session: if the owner reports the Linux boot, read `data/logs/latest.log` and `data/logs/kubejs/server.log` for ERROR lines and the `[WinterBound] pack version ...; isDedicatedServer=..., isDedicated=...` line. If `isDedicated=error`, replace `server.isDedicated()` with `server.isDedicatedServer()` in the six host checks (12_deepening_winter, 30_progression_ledger, 32_commission, 61_longest_night, 70_christmas_reborn, 72_holidays) for beta.2. Then mark the 12 side reviews' `serverBootEvidence` and record `docs/testing/beta1-server-01.json`.

Building a beta: bump `pack.json` and `config/winterbound/pack.json`, `node tools/Update-Overrides.mjs`, `node tools/Build-ReleaseLock.mjs`, `node server/Build-Server.mjs` (updates the committed manifest), commit, then `node tools/Build-ClientExport.mjs` and `node server/Build-Server.mjs --release` from the clean commit, and write the release record.


State: rc4 built (`dist/WinterBound-0.10.0-dev-rc4.zip`, SHA-256 `2e4d496c2c7258425d4fb22517672b618295e8357b457181d9a4c7518e681821`, [rc4-01](testing/rc4-01.json)), static only. It contains the rc3 playtest fixes, the 13-group questbook with 34 chapter links (ADR-065), and siege explosions that spare containers, the ward, stations and anything outside the arena. Lock issues are sorted in [LOCK-ISSUES.md](LOCK-ISSUES.md); the lock is unapproved. The owner tests gameplay personally: [RC4-OWNER-PLAYTEST.md](testing/RC4-OWNER-PLAYTEST.md) in a copied rc3 world (profile `WinterBound (8)`, world `New World (1)`), then [RC4-LAB.md](testing/RC4-LAB.md) (L1 in the rc4 profile; L2-L4 in the development instance with the local `/wbdev` fixtures). When results arrive, read the rc4 profile's `logs/kubejs/server.log` for runtime ERROR lines and record `owner-playtest-04.json`.

Agent notes: FTB Quests links are raw JSON description lines; the validator checks them, and the wiki renders them as page links. Group folding is not saved by FTB Quests 2001.4.17. Launching the development instance rewrites shader .lang files and `config/embeddium-options.json`; restore them before `validate --instance` (see the memory notes in earlier handoffs).

# WinterBound handoff — 2026-12-04, after the owner's rc3 playtest

State: the owner played the rc3 import (profile `WinterBound (8)`, fresh worlds) and reported ([owner-playtest-03](testing/owner-playtest-03.json)). Passed: skis, heating quest, powder snow; logs show clean script loads, 4,000 points given without a daily limit and the 16-stack Last Hearth shipment collected in one trip. Fixed since rc3 (static, ADR-064): Rhino nested-const fault on the desk's sneak branch and two siblings, plus a validator check; *Lined for the Long Night* reads linings on the armour (shift-click safe); boiler warmth 5 -> 10. Thermometer display: known issue, deferred by the owner. Team quest sharing answered from FTB Quests' configuration and recorded as a deferred two-client test. No new export was built; rc3 remains the latest ZIP.

Next: build rc4 when the owner wants to re-check (boiler on an early night and later, shift-clicked linings, sneak-use of the desk), then the rest of RC3-OWNER-PLAYTEST (Part A in a copied world, multi-trip collection); lock approval; Standard siege safety run; presets.

# WinterBound handoff — 2026-12-04 (0.10.0-dev, client release candidate rc3)

State: RC3 answers the owner's play of rc2 ([owner-playtest-02](testing/owner-playtest-02.json)): HUD overlap (Inventory HUD+ config), ski/sled/snowboard JEI variants, manual boiler, 33 advancement-to-item conversions, any raw fish, honest narrative, no daily contribution allowance, 4,000-18,000 EP goals, large shipments collected in journalled trips, opt-in bulk offer (ADR-062, ADR-063). **Static only** ([rc3-01](testing/rc3-01.json)): no client was started because the owner was playing rc2 in `WinterBound (7)` at the time. The rc3 ZIP is built locally at `dist/WinterBound-0.10.0-dev-rc3.zip` (SHA-256 `fecb3bb08d9ce8d946ae602cf10663d10940f542aa91346aec423d2a2043994c`, reproducible); rc2 and rc1 are kept.

Code map: delivery snapshot, trips and review in `kubejs/server_scripts/30_progression_ledger.js` (`wbSnapDelivery`, `wbBeginCollect`, `wbFinishCollect`, `wbResolveCollect`, `wbSameStacks`); desk UI, multi-container collection and `preview|confirm <project> all` in `32_commission.js`; goals and shipments in `25_campaign_definitions.js`; tests `tools/Test-Progression.mjs` and `tools/Test-Commission.mjs`; generated wiki page `wiki/docs/reference/projects.md` from `tools/Build-Wiki.mjs`.

First thing next session: if the owner has loaded rc3, read `logs/kubejs/server.log` and `client.log` of their rc3 profile for Rhino errors in 30_progression_ledger.js, 32_commission.js, 35_quest_tasks.js and 51_skiing_jei.js.

Next: the owner imports rc3 and follows [RC3-OWNER-PLAYTEST.md](testing/RC3-OWNER-PLAYTEST.md) (Part A natural in the copied rc2 world, Part B cheat lab in `WB-RC3-Lab`); lock approval; Standard siege safety run; presets.

# WinterBound handoff — 2026-12-03 (0.10.0-dev, client release candidate rc2)

State: RC2 "The Deepening Winter" answers the first owner playtest ([owner-playtest-01](testing/owner-playtest-01.json)); evidence in [rc2-01](testing/rc2-01.json). The rc2 ZIP is built locally at `dist/WinterBound-0.10.0-dev-rc2.zip` (SHA-256 `54454e323927d413896c964ff9199b8eefefd9d1da0a29330372298c48e81a62`); rebuild it with `node tools/Build-ClientExport.mjs --out dist/WinterBound-0.10.0-dev-rc2.zip` after `node tools/Build-ReleaseLock.mjs`. rc1 is kept beside it.

Harness notes: the private `91_longest_night_dev.js` has `/wbdev temp <label> [seconds core]` (clears grace, sets body temperature through Cold Sweat's API and logs every trait after N seconds) and `/wbdev climateprobe`; `/winterbound climate lab <hours|off>` previews a climate stage in a `wb_dev` world. Production quest tasks stay closed while `wb_dev` exists. Background input cannot hold movement keys, so walking and skiing need a person. Launching the client rewrites seven Euphoria Patches shader language files and `config/embeddium-options.json`; restore them from the latest baseline before `validate --instance`.

Next: owner imports rc2 and plays the second playtest in a fresh world ([OWNER-PLAYTEST.md](testing/OWNER-PLAYTEST.md)); lock approval; Standard siege safety run; presets.

# WinterBound handoff — 2026-12-02 (0.10.0-dev, client release candidate rc1)

State: final client acceptance is partly done ([evidence](testing/final-acceptance-01.json)); the open list is [RELEASE-READINESS.md](RELEASE-READINESS.md). The rc1 ZIP is built locally at `dist/WinterBound-0.10.0-dev-rc1.zip` (SHA-256 `2c22e1ce347fd18787895a1bd3c4298d157b87adbf4341387e0e71aa40b7ec8b`); rebuild it byte-for-byte with `node tools/Build-ClientExport.mjs --out dist/WinterBound-0.10.0-dev-rc1.zip`. After any mod or override change run `node tools/Build-ReleaseLock.mjs` first: the export builder refuses to run when the inventory and the lock differ.

Harness notes: `tools/dev/GameInput.ps1` now sends extended keys correctly (END, arrows) and has a `wheel:` step. The private `91_longest_night_dev.js` has `/wbdev commissionseed`, `/wbdev interrupt <project>` and `/wbdev ledger` for Commission fixtures. A 1600x900 window caps GUI scale at 3; use 1920x1080 to see scale 4.

Next: owner import and playtest ([OWNER-PLAYTEST.md](testing/OWNER-PLAYTEST.md)), lock approval, Standard siege safety run, presets.

# WinterBound handoff — 2026-12-02 (0.10.0-dev, Northern Chronicle slice)

Read [the outline](../design/NORTHERN-CHRONICLE.md) first. The slice is in: Act I as four chapters (`a_welcome`, `a_home`, `a_land`, `b_survival` now *The First Workshop*), Act II's first two chapters (`c_settlement`, `c_hearth`), the Commission menu (`kubejs/server_scripts/32_commission.js`), Last Hearth delivery and gift (definitions in `25_campaign_definitions.js`, logic in `30_progression_ledger.js`), armour tags in `10_winter_world.js`. Quest edits used a scratch helper; IDs follow `questbook/ids.json` allocations `home`, `land`, `settlement`, `hearthstory`.

**Client test still to do** (fresh world from the export): every Act I quest completes as described (vegetable, bowl, armour and coal tags; the books render); the Commission menu, project page, preview, confirm, wrong-item and full-allowance refusals; collecting the delivery into a chest (and refusals: no chest, too few slots, non-helper); the gift with a full inventory, after relog, and for a late joiner; the three new custom tasks; save/reload. Refresh registry evidence afterwards (`92_registry_autodump.js` dump, then `node tools/Update-QuestRegistryEvidence.mjs`): new item IDs (blast furnace, spruce log, written books) are not in the committed evidence yet. Then Acts II-VI in the same pattern.

# WinterBound handoff — 2026-12-02 (0.9.1-dev, player experience)

0.9.1 rewrote the questbook by hand (style guide in [QUESTBOOK-STYLE.md](QUESTBOOK-STYLE.md), ADR-054 to 056), rebuilt the first winter, added five profession stages and fixed the client defaults. Everything builds and validates (`node tools/Build-Questbook.mjs --check`, Test-Questbook, Test-Progression, validate). The 0.9.1 export imports and reaches a new survival world; UI after-shots are in `docs/testing/ui-091/after/`.

Not done: the timed first hour and the engineering, casual and adventure paths ([playtest-091](testing/playtest-091.json)). Agent play stalls on camera control in a cheat-free world, so these are best played by the owner. Before Beta, give `engineering_mixer` a proof key (journey review, shortcut 1).

## Earlier handoff — 2026-12-02 (0.9.0-dev, balance work static-validated)

0.9.0 is the balance milestone (feature freeze). Start from the [balance report](balance/README.md) and [RELEASE-READINESS.md](RELEASE-READINESS.md). Everything in 0.9.0 is logic-tested only. The next session with Computer Use should run the smoke checks in PROJECT_STATUS "Recommended next steps" before anything else. Then fix the MCA onboarding (needs `config/mca*.json` from the instance) and do the jar checks.

Static tools added: `node tools/Simulate-Campaign.mjs` (balance model, exits non-zero if any group cannot finish). Host command: `/winterbound scale [solo|small|standard|large]`.

## Earlier handoff — 2026-12-01 (0.8.0-dev, after client acceptance)

0.8.0 is a feature freeze. Start from [RELEASE-READINESS.md](RELEASE-READINESS.md). Acts V and VI passed singleplayer client acceptance ([longest-night-02](testing/longest-night-02.json), [christmas-reborn-02](testing/christmas-reborn-02.json)) and the Act VI gate is open.

**Client testing through Computer Use (works on the owner's desktop):** launch via CurseForge > WinterBound > Play (player Chogothigon). Synthetic right-clicks do not register in-world: temporarily bind Use Item to End and restore Right Button afterwards. Turn the camera with `/tp @s ~ ~ ~ <yaw> <pitch>`; GUI clicks and right-clicks work. Wait about 0.5 s after closing chat before typing. Never run two clients on one save; ask before closing a client the owner started.

**Local developer files (gitignored, never released):** `92_registry_autodump.js` adds `wb_dev` about 10 s after the first login of every world load, which makes claims and offerings refuse; remove it (`/scoreboard objectives remove wb_dev`) before any production check. `91_longest_night_dev.js` has `/wbdev seedact5` and `/wbdev seedact6` (developer worlds only). Fixtures used in 0.8.0 are copied under the project files `playtest-0.8/fixtures/`.

**Next:** presentation fixes (ChristmasPack edition/panorama/splashes, tips pool, MCA onboarding text), a decision on Tombstone credit from event kills, Standard/Hard runs, questbook visual pass, clean export.


**Resource packs:** don't toggle packs in a long-running client. On 2026-12-02 an in-session reload ran out of heap (8 GB) and Minecraft cleared every selected pack. Relaunch instead; the default order lives in `config/defaultoptions/options.txt` (last entry wins).

## Earlier handoff (0.8.0 static work)


0.8.0 is a feature freeze. Start from [RELEASE-READINESS.md](RELEASE-READINESS.md). Branding is generated by `node tools/Build-Branding.mjs`; tips live in `kubejs/assets/winterbound/tips/`; controls in `config/winterbound/keymap.json` (apply with `node tools/Apply-Keymap.mjs`). Computer Use was not available in the 0.7.0 or 0.8.0 sessions; do not substitute input automation for it. Never close a client the user started without permission.


**0.7.0-dev Christmas Reborn** is written and logic-tested but not yet seen in a client. Order of work for the next session: (1) never run two clients on one save; ask the user before closing a client you did not start; (2) after adding items, load any disposable world once: the local, gitignored `kubejs/server_scripts/92_registry_autodump.js` runs `/wbdev dumpregistries` 10 s after the first login, then run `node tools/Update-QuestRegistryEvidence.mjs` and `node tools/Build-Questbook.mjs`; (3) with Computer Use, finish The Longest Night acceptance below, then flip `actGates.christmas_reborn` to `'open'`; (4) play Act VI in a preview world (`/winterbound campaign preview christmas_reborn on`), the advent calendar (`/winterbound advent`), `/winterbound feast`, `/winterbound build`, `/winterbound festival` and `/winterbound star`. Run `node tools/Test-ChristmasReborn.mjs` with the other logic tests.

## 0.6 notes (still current for Act V)

Read [AGENTS](../AGENTS.md), [status](PROJECT_STATUS.md), [0.6 brief](../design/LONGEST-NIGHT-BRIEF.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md) and [evidence](testing/longest-night-01.json). **0.6.0-dev is an experimental content candidate, not a completed Story milestone.**

- Branch `claude/project-thread-nhqvuo`; public origin https://github.com/chogothigon/winterbound. Main stays alpha.4 (`599cb2e`); no merge/default-branch change.
- MC 1.20.1 / Forge 47.4.6 / Java 17, 311 JARs unchanged. 310 quests / 20 chapters; 23 in The Longest Night. Seven optional skill trees, eight active projects, 30 fragment sources (16 classified noncombat). Stable IDs retained.
- Definitions `60_longest_night_definitions.js`, runtime `61_longest_night.js`, blocks/items `startup_scripts/50_longest_night.js`, Forge hooks `45_boss_damage.js`. Edit quest source/specs, then run `node tools/Build-Questbook.mjs`; never edit generated SNBT or renumber IDs.
- Story five waves, Standard six, Hard seven. Only vanilla undead in the active arena roster. Supply stations consume items; repairs/healing at capacity refuse; participation requires six points; rewards use keyed schema-3 entitlements. Full runtime acceptance remains open.

## Immediate client continuation

Computer Use was stopped by physical Escape. The user clarified it was unintentional and authorized resumption, but the helper returned the same stop again. No further UI calls were made. Last observed client was paused; saved event is `night3`, Story, interrupted, checkpoint two, wave three, integrity 7/100, scale 1, four support points (two repair/two medicine). Normal save/reload preserved these fields; actual resume is still unrun.

Use the computer-use skill and its supported API for UI actions. Do not bypass a stopped helper with the historical PowerShell input harness. Recover control in a fresh turn before dependent gameplay checks. The Java client may still be running; verify processes before any cleanup or launcher restart. Do not run another client against the same save concurrently.

1. Reload final source (some handling/quest changes followed the observed run), remove `wb_dev`, use Survival. `/reload` re-adds `wb_dev` through the private datapack; remove it again before legitimate progress.
2. `/winterbound night` should offer resume. Resume preserves the old difficulty/scale/participants and restarts wave three with a new entity generation. Verify no stale enemies participate. Abandon if a fresh run is needed; it gives no refund/reward.
3. The copied tester inherited severe cold exposure. Local `m6_warm_shelter` supplies ordinary campfires/roof; it has not been run. Let warmth recover before treating survival as balance evidence. Do not use invulnerability or direct victory commands for the full Story claim.
4. Complete genuine combat and all four support interactions, failure/cleanup/cooldown/retry, victory/shared milestone, personal/no-attendance rewards and replay checks. Record assistance and consumed resources. Test final arrow/drop/XP/conversion protections and ordinary/multipart positive-damage credit.
5. Visually inspect the new chapter, then update evidence, status, changelog and roadmap before a runtime-tested commit/push.

## Private fixtures and evidence boundary

0.6 fixtures stay local, excluded from Git and release overrides: `tools/demos/m6_*.mcfunction` and `kubejs/server_scripts/91_longest_night_dev.js`. The latter provides gated `/wbdev seedact5` and read-only `/wbdev dumpnight <label>`; it is syntax-checked but its extraction from the older probe has not been reloaded. The prior expanded probe source is preserved at `local/winterbound/probes/90_dev_probe-m6-local-source.js`; tracked `90_dev_probe.js` was restored without losing that local work. Earlier already-committed fixtures remain historical.

Install local functions with `node tools/dev/Install-DemoFunctions.mjs WB-Dev-LongestNight`. Initial distant-platform fills failed before chunks loaded; retry after loading succeeded. Do not rerun arena construction over a live registered site. Existing fixture files are authoring aids, never production content. Raw logs, worlds and UUID-bearing probes remain private; hashes and observations are in the sanitized report.

Actual registry references were refreshed from the client dump after new items registered. Run `node tools/Update-QuestRegistryEvidence.mjs` only after a current dump. Mods rewrite authored configs with CRLF; normalize/hash with `node tools/Update-Overrides.mjs` before committing. Seven new runtime/asset paths plus the chapter are explicitly in release overrides; no developer probe/fixture is included.

## Checks and carry-overs

Run `node tools/Test-LongestNight.mjs` (23 scenarios), `node tools/Test-Progression.mjs` (23 plus 47 assertions), `node tools/Test-Questbook.mjs` (28 fixtures), generators, `node tools/validate.mjs` and `--instance`. These do not prove gameplay compatibility.

Preserve the 0.5 passes: four new chapters visually reviewed, 13 recipes resolved, assisted pistol Naga completed, Everbright firearm adjustment measured, Create press sheets to springs. Magic, complete melee/tier encounters and machine demonstrations remain open. The mixer rig was faulty; prove a powered native recipe before wrapping paper. Keep global TaCZ damage at 0.6 pending better evidence.

All dedicated/headless/Linux/LXC/Proxmox/multiplayer runtime and routine server package rebuilds remain **deferred** (ADR-017). No full-instance backup is needed for disposable worlds. Full Story acceptance gates closely dependent Act VI production expansion.
