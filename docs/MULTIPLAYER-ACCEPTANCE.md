# Deferred multiplayer and dedicated-server acceptance list

Status: **Batch G active** (ADR-066, 2026-12-06). None of these checks has run on the owner's server yet, so none is passed or failed. Order of work: [SERVER-PLAN.md](SERVER-PLAN.md) §3; the first owner-run session is [BETA1-TWO-PLAYER.md](testing/BETA1-TWO-PLAYER.md). Earlier sections keep their original "deferred" wording.

## Platform

- [ ] Rebuild the server package from the then-current lock, install it on native Ubuntu LXC (systemd), boot cleanly, stop, and restart. Tooling lives in `server/`; the alpha.4 manifest is historical.
- [ ] Two clients join; check mod-list and config sync (Better Combat, TaCZ, Fzzy Config, Iron's, Ars, FTB).

## Community ledger and quests

- [ ] Two players contribute at the same time; the final threshold resolves once and nobody's inventory goes negative or duplicates.
- [ ] Each player's personal quests stay independent; community bars show the same total for everyone.
- [ ] A late joiner (new UUID) receives each finished project's reward exactly once.
- [ ] Party create/join/leave/merge keeps personal quest progress valid with no reset farming; the community ledger is unaffected.
- [ ] Disconnect during delivery, full inventory, death or a dropped reward follow the documented rules.
- [ ] Server crash at each boundary (offering, milestone, delivery, contract): consistent with the residual-risk note.
- [ ] Fake players and automation (Create deployers, mechanical arms) cannot make offerings.
- [ ] Offering boxes inside other players' claims: decide and test the permission policy.

## Combat and magic

- [ ] TaCZ hit registration, reload and attachments synchronised between players; bullets respect claims and friendly-fire settings.
- [ ] Better Combat animations seen by other players; PvP opt-in rules.
- [ ] Iron's and Ars spells, summons and rituals in claimed areas; no claim bypass.
- [ ] Boss fights with several players: Naga, Frostmaw, Hydra, Netherite Monstrosity, Ignis, Wither, Ender Dragon (raid balancing).

## Settlement

- [ ] FTB Chunks claims, graves and Simple Voice Chat in both directions.
- [ ] It Takes a Pillage stays without sieges and golem replacement; village golems stay friendly.
- [ ] 5–10 player soak: tick times, chunk generation and memory.

## 0.4.0 framework acceptance additions — 2026-12-01 (deferred)

After feature completion, exercise schema3 on Java17 dedicated/LXC with two real clients: simultaneous explicit/automatic/capped offers; several eligible projects without silent consumption; Creative/spectator and Forge FakePlayer subclasses; cross-team quest resets/late joins and waiting accomplishments; full inventories, multi-stack/unstackable rewards, pending reward snapshot retention and daily/weekly contract rollover including time rollback. Inject physical crashes between consumption, world save, intent save, native inventory insertion and delivery confirmation. Inspect held delivering/review entitlements against actual inventory before operator reconciliation; do not automatically retry uncertain payouts. Singleplayer/adapter tests in rebuilding-framework-01 do not satisfy these tests. Verify actual own-brazier activation versus observation and cross-player placement; no ongoing radius scans. New economy/skills/shop sync acceptance follows the isolated client pilots.

## Economy acceptance additions — deferred until server phase

Run exact LC2.3.0.6 plus current authored settings with two real identities: customer/owner/spectator/outsider permissions, funded buy orders, empty stock/budget, overfull inventory, payment-slot/wallet/bank/autocollection transfers, ownership persistence/pickup/protection and concurrent clicks. Check mint/melt and all material/coin-pile/block exchanges, conditional recipes, loot injection, calendar reload and interest remain bounded/disabled. Exercise auction submission/final fee destruction and optional repair costs. Inject crashes around both native LC trades and schema3 contract payouts; single-identity normal persistence is insufficient. Retain the low-value experimental issuance until acceptance; no automatic retry of uncertain ledger payouts.

## Skills, gifts and railway additions — deferred until server phase (2026-12-01)

- [ ] Pufferfish's Skills sync for two players: experience from each activity, perks, respec and relog on a dedicated server; puffish_attributes values applied server-side.
- [ ] A hand-wrapped gift unwrapped by another player credits the wrapper exactly once, including while the wrapper is offline; self-unwrapping never credits.
- [ ] One gift per villager per game day holds across two players giving to the same villager.
- [ ] Northern Railway contributions from several players across all six routes, including the coin sink, reach surveyed/connected once; milestone rewards reach late joiners once; weekly freight opens only after connection.
- [ ] The "All Aboard" task completes for a passenger riding another player's train.
- [ ] The two-per-game-day daily contract budget is per player and survives relog.

## Echoes of the Star additions — deferred until server phase (2026-12-01)

- [ ] Two players wound the same boss and both stand within radius at its death: both gain participation, both can complete the quest, the fragment goes to whichever completes first, and each receives their own Frost Token once.
- [ ] A player who wounds a boss and then leaves the area, logs out or dies before its death is not credited; a player who never wounded it is not credited.
- [ ] Multipart bosses (Hydra, Ender Dragon) credit every attacker, not only the killer.
- [ ] Two players complete the same fragment quest in the same tick: exactly one fragment recorded; the ledger names one finder.
- [ ] Echoes recorded by an offline player apply when the Observatory opens; the finder's keepsake is delivered at next login.
- [ ] Simultaneous offerings to the Observatory and Winter Guard from several players across all routes, with route caps per player.
- [ ] Sky surveys are per player (two players at one site each record their own); rail-journey distance is per rider on a shared train.
- [ ] Frost Token entitlements survive relog, quest resets and team changes without duplication; Creative operators cannot gain them.
- [ ] Twilight Forest progression with shared trophies: a friend's trophy unlocks regions for others while personal participation still gates the mastery quests.
- [ ] Blue Skies native-gear nerf and dungeon restrictions behave identically on a dedicated server.

## Longest Night additions — deferred until server phase (2026-12-01)

- [ ] Star Ward arena (ADR-067): two players propose and survey separate sites at the same time without interfering; the survey budget holds TPS at 20; an operator's `site debug` matches what players see; a restart keeps the confirmed site and its spawn cache; a beta.1 world upgrades without losing its site or quest progress ([STAR-WARD-ARENA-PLAYTEST.md](testing/STAR-WARD-ARENA-PLAYTEST.md) section E).
- [ ] Two identities attempt prepare/start concurrently; one event/attempt wins. Host-only configuration and operator site approval cannot be bypassed, including through another dimension at the same coordinates.
- [ ] Claims/build permissions: approve isolated boundaries, station use/breaks, enemy/projectile containment and no damage to unrelated players, NPCs or structures.
- [ ] Snapshot participant scaling excludes Creative/spectator/fake/developer players. Late arrivals never increase pressure; role changes and reconnects retain participation.
- [ ] Simultaneous medical/meal/repair/lantern actions consume exact supplies once, enforce caps/timers and grant meaningful benefits; no attendance or no-op rewards.
- [ ] No eligible players, unloaded arrivals, missing enemies, restart during every wave and stale entity chunks all interrupt safely. New checkpoint generation refuses old entities; cleanup never credits kills or touches natural mobs.
- [ ] Melee, bow, TaCZ, Iron's and Ars damage attribute defence correctly. Actual shield blocks count; merely holding a shield and immune hits do not. Ordinary/multipart natural bosses obey recent/minimum applied-damage rules.
- [ ] Event drops/XP, projectile block impacts, conversions and every skill/currency/fragment/token hook remain bounded; Standard/Hard enemy caps and 5–10 player tick load hold.
- [ ] Shared victory reaches late joiners once; personal medal/tokens/trophy require participation and never repeat per key after replay, quest/team resets, death, disconnect or full inventory.
- [ ] Crash/rollback at event completion, ledger save, entitlement intent, inventory insertion and confirmation enters conservative pending/review states. Do not infer atomic transactions from normal singleplayer persistence.

## Christmas Reborn additions — deferred until server phase (2026-12-02)

- [ ] Several players contribute to Santa's Workshop and the Festival across all routes; milestones resolve once; late joiners receive the rocking horse, plaque, ornaments, ribbon and keepsake once.
- [ ] Festival square confirmation and celebration started by a non-op host on a dedicated server is refused; an operator can start it; everyone in the square receives the hamper once.
- [ ] The Northern Star ceremony with several witnesses; a player logging out mid-ceremony; a server restart mid-ceremony records nothing.
- [ ] Advent doors claimed by several players across a day boundary in the configured timezone; a server in another timezone uses the configured zone.
- [ ] Secret Santa with 3–10 players: private assignments, delivery only to the assigned recipient, a member leaving mid-exchange, an offline giver, cancellation.
- [ ] Snowball rounds between two or more players: bystanders never score or are scored on; rounds end and clean up; cups once per season.
- [ ] Building competition: submissions, votes, host award; no self-award.

## Team quest sharing — deferred until server phase (2026-12-04, owner question in owner-playtest-03; expanded for RC4)

Expected behaviour comes from FTB Quests 2001.4.17 and the pack's settings (progress per FTB party, rewards claimed per player, `default_reward_team: false`); none of it has been seen with two players. Use two accounts, A and B, on the dedicated server, each starting solo.

- [ ] **Two independent players.** A completes a quest B has not. B's book still shows it open; B cannot claim A's reward.
- [ ] **Joining the same party.** B joins A's party. Expected: B sees A's completed quests as complete. Record what happens to B's own earlier completions (FTB Quests merges data on join; confirm they are kept).
- [ ] **Completing a quest together.** With both in the party, B completes a new quest. It shows complete for A too.
- [ ] **Individual reward claims.** A and B each claim that quest's item reward once. A second claim by either is refused.
- [ ] **Joining with existing progress.** C plays solo, completes three quests and claims one reward, then joins the party. C keeps those three completions and does not get the claimed reward again.
- [ ] **Leaving and rejoining.** B leaves the party, then rejoins. Record which completions B keeps while solo. B cannot claim any reward twice by leaving and rejoining.
- [ ] **Duplicate reward prevention under load.** A and B click Claim on the same quest at the same moment; each receives one reward.
- [ ] **Personal accomplishments and medals.** A finishes a Commission gift, a Longest Night personal medal and a Frost Token deed. Only A receives those code-granted rewards; B, in the same party, does not.
- [ ] **World-wide community milestones.** A player outside the party contributes to a community project; the milestone and its shared reward reach every eligible player, party or not.
