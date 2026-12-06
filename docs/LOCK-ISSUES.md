# Candidate lock: open issues and server selection (RC4 review, 2026-12-04; Batch G update 2026-12-06)

**Batch G update (2026-12-06).** The twelve unreviewed install sides below are now recorded for their exact bytes in
`docs/inventory/server-sides.json` (review `batch-g-2026-12-06`): the eleven *both* JARs target the server and
SimplyTooltips stays client-only (its only dependant, Simply Swords, declares it `side=CLIENT`). The regenerated lock
has **246 server artifacts** and **6 open issues** (only the distribution flags remain). Every one of the twelve is
still **provisional**: `serverBootEvidence` stays null until a clean dedicated-server boot and a real client join of
exactly this selection pass, and nothing is called server-compatible merely because the server did not fail on it
first. The server bundle is built by `server/Build-Server.mjs` (see [SERVER-PLAN.md](SERVER-PLAN.md)). The older 58
included JARs without an exact-version publisher side remain covered only by the alpha.4 Windows headless boot and
need the same Linux boot evidence.

The candidate lock `mods.lock.json` (290 artifacts: 289 JARs and one shader pack) lists 18 open issues. It stays **not approved**: `pack.json` `releaseLock` remains null until the owner approves it. This page sorts the issues by what they block. The sides below are **proposals on paper** from each JAR's `META-INF/mods.toml`, its dependants in the lock and what the mod does. A dependency's side field is not proof of a mod's install side; each proposal is confirmed only by the dedicated-server boot and two-client join in Batch G (ADR-017), which is deferred.

## Blocks the private multiplayer Beta (server package)

These 12 JARs are marked client-only in the lock because their install side was never reviewed for these exact bytes. A server package built from the lock today would leave them out, and every one that adds blocks, items, entities, data or network packets would stop the server or the client join. Resolution: the owner approves the proposed side, the lock is rebuilt with it, and the Batch G server boot confirms it.

| JAR | Proposed side | Evidence |
|---|---|---|
| ars_nouveau-1.20.1-4.12.7-all.jar | both | Registers blocks, items, entities; ships 1,097 recipe and loot files |
| bettercombat-forge-1.9.0+1.20.1.jar | both | Server-side attack handling with client animations; requires playeranimator |
| epic-knights-1.20.1-forge-10.15.jar | both | Registers armour and weapons (`magistuarmory`); 435 data files |
| fzzy_config-0.7.7+1.20.1+forge.jar | both | Configuration library required by Simply Swords (both) and SimplyTooltips |
| irons_lib-1.20.1-2.4.0.jar | both | Library for Iron's Spells; registers data |
| irons_spellbooks-1.20.1-3.16.4.jar | both | Registers spells, items, entities; requires playeranimator |
| lightmanscurrency-1.20.1-2.3.0.6.jar | both | Coins, traders and banks; declares `displayTest = MATCH_VERSION` (client and server must match) |
| player-animation-lib-forge-1.0.2-rc1+1.20.jar | both | Required by Better Combat and Iron's Spells, both of which run on both sides |
| puffish_skills-0.19.2-1.20-forge.jar | both | Skill trees are granted and stored on the server; WinterBound defines its own trees |
| simplyswords-forge-neoforge-1.70.2-1.20.1.jar | both | Registers weapons; 395 data files |
| tacz-forge-1.20.1-1.2.0-hotfix.jar | both | Guns, ammunition and server-side hit handling; quests use its items |
| SimplyTooltips-forge-0.1.5-1.20.1.jar | client only | Tooltip display; no registries or data; nothing in the lock depends on it. The server boot must confirm it is not needed there |

## Affects public distribution only (documentation)

These 6 JARs have CurseForge's third-party distribution flag off. The CurseForge app installs them for players from the pack manifest, so the client export is not affected (confirm in the fresh import, B8). They may not be bundled in any public server pack.

| JAR | Side | Private Beta | Public release |
|---|---|---|---|
| christmasmusicdiscs-1.20.1-v1.3.jar | both | The owner downloads it from CurseForge into the server's `mods/` | Server instructions name it as a manual download |
| farmers_delight_christmas_edition-V1.0.2-forge-1.20.1.jar | both | Same | Same |
| the-orcs-1.0-FORGE-1.20.x.jar | both | Same | Same |
| tombstone-1.20.1-9.0.9.jar | both | Same | Same |
| entityculling-forge-1.9.4-mc1.20.1.jar | client only | Not on the server | No server action |
| notenoughanimations-forge-1.11.1-mc1.20.1.jar | client only | Not on the server | No server action |

## Server artifact selection (on paper, not built)

- Start from the lock's 235 artifacts already targeted at both sides.
- Add the 11 JARs proposed as *both* above once the owner approves them: 246 JARs.
- Leave out the remaining 44 client-only artifacts (the shader pack and SimplyTooltips among them). Today the lock has 55 client-only entries; 11 of them move to both sides above.
- The four distribution-restricted *both* JARs are placed by hand from CurseForge for the private Beta and never committed or redistributed.
- Overrides: the lock's server-targeted entries in `release-overrides.json`. Developer scripts (`90_dev_probe.js`, `91_longest_night_dev.js`, `92_registry_autodump.js`) are not in the overrides and must never be added.
- Java 17, Forge 47.4.6 server installer; Ubuntu LXC with systemd (see [SERVER-PLAN.md](SERVER-PLAN.md)).

Built in Batch G: `server/server-manifest.json` (generated) replaces the alpha.4 `experimental-manifest.json`, which is removed. The four restricted *both* JARs are accepted by the installer only from a local folder with exact hashes.
