# WinterBound release checklist

This is the single authoritative list. It was updated **2026-12-04** at 0.10.0-dev rc4. The owner played rc3 ([owner-playtest-03](testing/owner-playtest-03.json)): skis, the heating quest and powder snow passed, and the rc3 logs show large offers and a one-trip collection; the fixes from that playtest and the RC4 navigation and siege changes are static-validated in rc4 ([rc4-01](testing/rc4-01.json)). Earlier: the owner's play of rc2 ([owner-playtest-02](testing/owner-playtest-02.json)), rc3's static record ([rc3-01](testing/rc3-01.json)). Before that: the first owner playtest ([owner-playtest-01](testing/owner-playtest-01.json)) and the RC2 client checks ([rc2-01](testing/rc2-01.json)); earlier evidence: [final-acceptance-01](testing/final-acceptance-01.json). Feature classes and the reasons behind them are in [FINAL-AUDIT.md](FINAL-AUDIT.md). Historical evidence stays in `docs/testing/`.

Status words:

- **Passed**: seen in the client, with a record.
- **Static**: the source check, the logic tests and the questbook check pass, but it has not been played.
- **Partial**
- **Unrun**
- **Deferred**: belongs to the server and multiplayer phase (ADR-017).

**Verdict: not ready for release.** The client release candidate `dist/WinterBound-0.10.0-dev-rc4.zip` (SHA-256 `2e4d496c2c7258425d4fb22517672b618295e8357b457181d9a4c7518e681821`) is built from an exact candidate lock; rc3, rc2 and rc1 are kept. RC4 regroups the questbook (B11), and the owner tests it in a copied rc3 world ([RC4-OWNER-PLAYTEST.md](testing/RC4-OWNER-PLAYTEST.md)) and in cheat labs ([RC4-LAB.md](testing/RC4-LAB.md)): multi-trip delivery collection, the interrupted-trip review (B6) and the siege (I1). Still owed: a fresh CurseForge import of it (B8), the owner's natural playtest (B9), the ChristmasPack rights decision (B10), the owner's approval of the lock, and the important items below. Multiplayer is deferred to Batch G.

## Blocking (no release candidate without these)

| # | Item | Status | How to close |
|---|---|---|---|
| B1 | Apply removal batch m10-final-01 on the device | Passed ([final-acceptance-01](testing/final-acceptance-01.json)) | Move the 22 JARs to `.winterbound/quarantine/m10-final-01/mods/`, run `node tools/Update-Inventory.mjs`, then `node tools/validate.mjs --instance <instance>`. Boot a fresh disposable world and set `runtimeResult` in removals.json. |
| B2 | Registry evidence from the client | Passed ([final-acceptance-01](testing/final-acceptance-01.json)) | Run `/wbdev dumpregistries` in a dev world, then `node tools/Update-QuestRegistryEvidence.mjs`. Build-Questbook must stop warning about the static scan. |
| B3 | Clean script load with the 0.10 sources | Passed ([final-acceptance-01](testing/final-acceptance-01.json)) | Startup and server scripts load with 0 KubeJS errors, and the self-test passes. |
| B4 | Questbook in the client: all 42 chapters open, no missing icons, armour quests accept any single piece | Partial: armour passed; 31 of 42 chapters inspected, two missing icons and a stray line fixed; the rest checked statically ([final-acceptance-01](testing/final-acceptance-01.json)) | Open each chapter at GUI scale 3. Hand in one fur piece and one gold piece. |
| B5 | Northern Commission in a fresh world | Passed on rc1 code in a seeded disposable world ([final-acceptance-01](testing/final-acceptance-01.json)); rc3 changed it (ADR-063): large offers with no daily limit observed in the owner's rc3 logs ([owner-playtest-03](testing/owner-playtest-03.json)); the sneak-use status list threw a script error, fixed (static, ADR-064); stale preview, contracts page and host recovery not re-checked on rc3 | Open the desk. Preview, confirm and collect into a chest. Check that a stale preview is refused, that the contracts page links work, and that host recovery works after an interrupted collection. |
| B6 | Construction delivery and gift for one project, end to end | Passed on rc1 code ([final-acceptance-01](testing/final-acceptance-01.json)); rc3: the 16-stack Last Hearth shipment was collected in one trip in the owner's game (log, [owner-playtest-03](testing/owner-playtest-03.json)); multi-trip collection, a full container and trip review still owed | Use the Winter Market on a small profile. The delivery lands, the gift is given once, and a re-log grants nothing new. |
| B7 | Release lock and client export | Partial: candidate lock and rc4 export built (SHA-256 `2e4d496c2c7258425d4fb22517672b618295e8357b457181d9a4c7518e681821`, [rc4-01](testing/rc4-01.json)); rc3 `fecb3bb08d9ce8d946ae602cf10663d10940f542aa91346aec423d2a2043994c`, rc2 `54454e323927d413896c964ff9199b8eefefd9d1da0a29330372298c48e81a62` and rc1 `2c22e1ce347fd18787895a1bd3c4298d157b87adbf4341387e0e71aa40b7ec8b` kept); the owner approves the lock and its 18 open issues, sorted in [LOCK-ISSUES.md](LOCK-ISSUES.md) (12 install sides block the private multiplayer Beta's server package; 6 distribution flags affect only public distribution), then `pack.json` `releaseLock` is set | `node tools/Build-ReleaseLock.mjs`, then `node tools/Build-ClientExport.mjs --out dist/WinterBound-0.10.0-dev-rc1.zip`. The builder refuses any difference from the lock. |
| B8 | Fresh CurseForge import of that export reaches a new world | Unrun | Use 8 GB. Record the time to the title screen and the time to spawn. |
| B9 | Owner natural-progression playtest (no cheats), first 60 minutes | Partial: rc1 played (pacing accepted, [owner-playtest-01](testing/owner-playtest-01.json)); rc2 played and answered in rc3 ([owner-playtest-02](testing/owner-playtest-02.json)); rc3 played in fresh worlds ([owner-playtest-03](testing/owner-playtest-03.json)): skis, heating quest and powder snow pass, fixes static; Part A in a copied world (A6-A9, A11) not reported | Follow [testing/RC4-OWNER-PLAYTEST.md](testing/RC4-OWNER-PLAYTEST.md) in the copied rc3 world. |
| B10 | Rights for the inherited ChristmasPack textures | Open | The owner decides: keep with evidence, or replace or remove them. |
| B11 | RC4 questbook navigation: 13 groups, chapter links, progress kept in a copied rc3 world | Static ([rc4-01](testing/rc4-01.json)): 42 chapters and 514 quests with unchanged IDs, 34 links checked against existing quests | RC4-OWNER-PLAYTEST C2-C4 and C10. |

## Important (before the public announcement)

| # | Item | Status |
|---|---|---|
| I1 | One Standard Longest Night on the 0.9.1 siege, including the Herald's second phase and an evoker's vexes (Legendary, or a cheats-on lab) | Static (siege-safety fixes in FINAL-AUDIT section 3; RC4: event explosions spare containers, the ward, stations and anything outside the arena, Test-LongestNight 31). Procedure: [RC4-LAB.md](testing/RC4-LAB.md) L3 and L4 |
| I2 | GUI scales 2 to 4: the Tips box overlapping the hearts at scale 4; the JEI keys shown in the quests (R and U); the thermometer and backpack HUD overlap the owner reported | Partial: Tips box clear at scales 2 and 3; JEI keys corrected (R recipes, U uses); HUD overlap not reproduced at scales 2 and 3; scale 4 unseen |
| I3 | Cozy and Performance presets, with frame time and memory measured with spark | Unrun (one startup sample: 85 s from launch to in-world at 8 GB) |
| I4 | Nether expedition, played once through trades only, with no portal | Static |
| I5 | Investigate list: structure density per hour of travel, AI-Improvements and mobtimizations during the siege, and the lootintegrations tables | Unrun |
| I6 | Wiki builds strictly and deploys behind Nginx (see [wiki/README.md](../wiki/README.md)) | Strict build passed; branch defaults fixed; not deployed |
| I7 | MCA onboarding offers only winter starts | Partial |
| I8 | Engineering, magic and storage tutorials (mixer, trains, AE2, Ars, Iron's) | Partial |
| I9 | Star Ward arena rework (ADR-067): site survey, approval, randomized arrivals, beta.1 site migration, timings on the dedicated server | Static (Test-StarWardArena 27, Test-LongestNight 32); owner playtest [STAR-WARD-ARENA-PLAYTEST.md](testing/STAR-WARD-ARENA-PLAYTEST.md) |

## Optional (nice to have)

| # | Item | Status |
|---|---|---|
| O1 | Research shortlist (Exposure, Scholar, Create: Connected, Copycats+, Chunky): see [RESEARCH.md](RESEARCH.md). None is added without its own batch. | Researched |
| O2 | Corail Tombstone credit from event kills | Accepted tradeoff |
| O3 | Remaining combat carry-overs (bosses in Twilight and Blue Skies) | Partial |
| O4 | Hard, Nightmare and Legendary timings | Unrun |
| O5 | Thermometer display still wrong after the RC3 HUD fix (owner, [owner-playtest-03](testing/owner-playtest-03.json)) | Known issue, deferred by the owner for the beta; cause not yet identified (the Inventory HUD+ rows were applied as shipped) |

## Deferred: server and multiplayer (Batch G, needs the owner's approval)

Everything listed in [MULTIPLAYER-ACCEPTANCE.md](MULTIPLAYER-ACCEPTANCE.md):

- the dedicated server pack;
- Ubuntu LXC with systemd and Java 17;
- two-client joins;
- concurrent offerings;
- Secret Santa and snowball rounds with real players;
- a soak test with 5 to 10 players.

Batch G started 2026-12-06 ([server plan](SERVER-PLAN.md)): the lock-driven `server/server-manifest.json` and the Beta.1 server bundle replace the alpha.4 experimental manifest. Nothing has been deployed to the owner's host yet.

## Already passed (kept for reference)

These passed in singleplayer:

- The Longest Night, Story ([longest-night-02](testing/longest-night-02.json));
- Christmas Reborn and the advent calendar ([christmas-reborn-02](testing/christmas-reborn-02.json));
- the title screen and its branding ([presentation-01](testing/presentation-01.json));
- the 0.9.1 export import ([playtest-091](testing/playtest-091.json));
- the 0.9.0 smoke test ([balance-01](testing/balance-01.json)).
