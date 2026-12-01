# Deferred multiplayer and dedicated-server acceptance list

Status: **deferred** under ADR-017. None of these checks have run, so none is passed or failed. Run them all in the stabilization phase on a Java 17 dedicated server with at least two real clients. Updated 2026-12-01.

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
