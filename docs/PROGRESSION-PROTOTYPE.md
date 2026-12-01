# Independent progression prototype

Status: **singleplayer slice implemented and passing** ([evidence](testing/progression-01.json), ADR-023); multiplayer acceptance deferred (ADR-017). Build this vertical slice after exact API/dependency selection and before writing the production questbook.

## Architecture to evaluate

Personal: FTB Quests backed by each player's personal/singleton team state. World campaign: a separate server-authoritative ledger keyed by campaign version and stable project IDs, outside FTB team completion. UUID-keyed entitlements track personal reward claims and contract windows. Explore proven adapters/mods first; implement KubeJS only if its exact 1.20.1 APIs can durably provide the required state and transaction behavior.

This proposal constrains FTB party sharing unless an independently verified adapter can preserve personal state in parties. Evaluate claim permissions/allies separately; never silently force everyone into a global party or promise independent progression with ordinary team rewards. Changing teams, leaving, merging and rejoining require explicit tests.

Use one original introductory personal quest, a Last Hearth community project accepting either bakery goods, building material or manufactured supplies, and a capped repeatable contract. Thresholds and exchange rates are prototype values, not final balance. A community display may mirror ledger state into the questbook, but the authoritative state must not be duplicated across separate teams.

## Ledger contract

Store schema/campaign versions, project IDs, accepted contribution totals, milestone transitions, contributor UUIDs and durable claim records. Contract keys include player UUID, contract ID and server-defined time window. Use server-authoritative validation and item consumption; never trust client counts, UI buttons or self-reported completion. Define deterministic rounding and cap contribution credit so multiple roles can substitute without cheap infinite loops.

Each submission and reward needs a unique durable operation ID and replay check. Inventory mutation, credit assignment and reward delivery must have a documented crash-consistency strategy. Mark-before-delivery can lose rewards; deliver-before-mark can duplicate them. A single saved boolean does not solve that window. Prefer durable entitlements with recoverable pending/delivered transitions and an auditable reconciliation rule; if scripts cannot make it reliable, choose a proven mechanism or narrowly scoped server mod after documenting the reason.

Persist with the world, independent of player login and FTB team membership. Use Minecraft server ticks/main-thread mutation for concurrency as appropriate, but test overlapping submissions rather than assuming it prevents replay. Define bounded record growth, migration rules and backup/restore coupling. Late joiners see completed community milestones and can claim only their intended catch-up entitlement once, without duplicating the server's shared reward.

## Acceptance tests — mandatory before full questbook

| Scenario | Required result |
|---|---|
| Two independent players | A's personal objective does not complete B's; both see the same campaign state |
| Three contribution roles | Each accepted route advances the same project at its documented exchange rate |
| Repeated submission/click or packet replay | One item consumption, one credit, at most one entitlement |
| Simultaneous final contributions | Threshold resolves once; no negative inventory or duplicated milestone/reward |
| Normal restart/save/reload | Personal, communal, contract and claim state persists |
| Crash at every consume/credit/entitle/deliver boundary | No duplicated value; pending operations reconcile under documented policy |
| Offline player and new UUID joining late | World state is current; personal introduction remains personal; catch-up claim follows policy |
| Party create/join/leave/merge/rejoin | Chosen personal policy remains valid; no reset farming |
| Daily/weekly boundary and clock adjustment | Server window policy is explicit; no repeated claim from reconnect or clock rollback |
| Full inventory, death, disconnect and dropped reward | Delivery/recovery policy works without silently losing or duplicating entitlements |
| Creative/admin and fake-player automation | Eligibility rules prevent unintended currency minting |
| World rollback and campaign schema migration | Backed-up world/ledger restore together; migration retains IDs and claim state |
| PvP/claims/protected community board | Unauthorized players cannot alter ledger, steal protected rewards or bypass contributions |

Record exact mod/API versions, two client identities, world seed/version, ledger snapshots and actual outcomes. Do not label this system proven based on an offline unit model alone. Full campaign, advent calendar and contracts follow only after this gate passes.

## Alpha.5 API research and implementation plan (2026-11-30)

Installed: KubeJS 2001.6.5, FTB Quests 2001.4.17, FTB Teams 2001.3.1, FTB XMod Compat 2.1.3. Inspected class lists, not every method signature; a probe script must confirm exact names before the slice is written.

- **FTB XMod Compat 2.1.3** exposes KubeJS events for FTB Quests (`QuestObjectCompletedEventJS`, `QuestObjectStartedEventJS`, `CustomTaskEventJS`, `CustomRewardEventJS`), team data wrappers (`FTBQuestsKubeJSTeamData`, `FTBQuestsKubeJSPlayerData`), FTB Teams player-team events and a KubeJS stage provider for quest stage tasks.
- **KubeJS `server.persistentData`** is saved with the world in `kubejs_persistent_data.nbt` (seen in our saves), independent of login and team membership.
- **FTB Quests progress is per team.** Every player keeps a solo player team for personal progress; party teams stay optional and are excluded from campaign authority.

Simplest reliable design, no helper mod yet:

1. **Personal:** ordinary FTB Quests chapters with solo player teams. Party sharing is disabled for campaign chapters by policy.
2. **Shared ledger:** `persistentData.winterbound.campaign` holds schema version, project totals per stable project ID, milestone transitions and contributor UUIDs. Only server-side KubeJS writes it.
3. **Contributions:** a protected contribution block or command consumes items server-side, converts them at documented rates (bakery goods, building materials or manufactured supplies) and records an operation ID before crediting. Credits are capped per role.
4. **Display:** community quests use FTB Quests custom tasks whose check reads the ledger, so every player's book shows the same shared total. Late joiners complete the display task the first time the check runs.
5. **Entitlements:** per-UUID records `pending → delivered`, keyed by milestone or contract and window. Login and a periodic tick reconcile pending records; delivery happens only from pending and flips to delivered in the same tick. A crash between give and flip can duplicate one stack, so rewards stay small and the reconcile log is auditable.
6. **Repeatable contracts:** window = in-game day index from the Overworld day counter; counters per UUID per contract per window; reconnect cannot reset them.

A narrowly scoped helper mod becomes justified only if the probe shows KubeJS cannot mark persistent data dirty reliably on every write, or if the crash window above proves unacceptable in testing.

Singleplayer plan: probe script, then the vertical slice with automated logic checks (replay, cap, window rollover, schema migration) and integrated tests of save/reload. Two-player independence, simultaneous final contributions, party join/leave and protection tests are recorded for the deferred server phase (ADR-017).

## Slice as built (2026-11-30)

`kubejs/server_scripts/30_progression_ledger.js`: project **Light the Last Hearth** (goal 300) accepts bakery goods (2 points), building materials (1) and workshop parts (3) through `/winterbound contribute`, each capped at 120 points per player per game day. Reaching the goal fires one milestone; every player, including later joiners, receives one entitlement of 4 lanterns, delivered at once or on next login. `/winterbound contract` takes 16 bread once per game day for 8 cookies. `/winterbound project`, `/winterbound claim`, operator `/winterbound selftest` (15 logic tests) and `/winterbound resetledger confirm` complete the prototype. Values are placeholders. Since added: the Hearth Offering Box (`winterbound:hearth_offering`, right-click to give, sneak-use for the total) and an FTB Quests custom task (tag `winterbound_last_hearth`) that copies the ledger total into each viewer's quest progress. Added 2026-12-01: a bounded audit log (`/winterbound log`, 200 entries), a second project **Raise the Winter Market** (goal 400; festive treats 3, timber 1, ironwork 2, each capped at 150 per player per day; opens only after the hearth is lit; reward one bell per player), its questbook bar (task `5A27C4B18E933103`), and the first personal chapter **Your Craft: Sorcery** (quests `5A27C4B18E934001`–`004`). A force-kill test showed the ledger and player inventories revert together to the last save. Next: decide whether the campaign should advance from FTB Quests completions as well as offerings, add more personal chapters (Steel, Powder, Hearth), and plan the multiplayer acceptance run.

## Ledger rules (0.3.0, ADR-024)

Content lives in `kubejs/server_scripts/25_campaign_definitions.js` (`global.WB_CAMPAIGN`: acts, projects, routes, milestones, accomplishments, activities, contracts, questbook task IDs). Logic lives in `30_progression_ledger.js` and reads only that structure.

- **Consumption:** only items whose tag matches an accepted route of the first open project (campaign order) are taken. Items taken = min(stack, floor(daily cap left / points), ceil(goal left / points)). An item is never taken unless its full value fits the daily cap. The last item toward a goal may overshoot, but the project total is clamped to the goal and the excess is discarded. Closed (finished), locked (prerequisite milestone missing) and future projects accept nothing.
- **Who may contribute:** Survival or Adventure players only. Creative and spectator players, Forge fake players (automation) and repeats within 10 ticks are refused. The offering box has no inventory, so hoppers and pipes cannot feed it.
- **Box placement:** every Hearth Offering Box is interchangeable and feeds the one server-wide ledger. Location-bound boxes were considered and rejected for 0.3.0 so that distant homesteads can still help.
- **Personal records:** `contrib[uuid][project]` keeps each player's share separate from `projects[project].total`.
- **Accomplishments:** a specialisation milestone quest listed in the campaign credits points once per player for each accomplishment ID. The credit goes to the first open listed project, or waits until one opens. Repeating or resetting the quest gives nothing more.
- **Activities:** `wbRecordActivity(id, project, points)` credits once per activity ID server-wide. It is reserved for future festivals, expeditions and boss events.
- **Rewards:** entitlements per player per milestone. On login, project completion or `/winterbound claim`, pending rewards are handed out only into free main-inventory slots and marked delivered in the same server tick. The rest stay pending, with a chat reminder.
- **Saves and crashes:** all mutations happen on the server thread within one tick, so a disconnect cannot split them. The ledger (KubeJS persistent data) and player inventories are written by the same world save. A force-kill reverted both together in testing. Residual risk: if the process dies while a save is half written, the two files could disagree by up to one save interval. That could duplicate or lose at most one small reward. Rewards therefore stay low-value (lanterns, a bell, a cake) until a stronger mechanism is justified. No atomic transaction is claimed.
- **Dropped or lost rewards:** a delivered reward is a normal item. If a player drops or loses it, it is not reissued; operators can inspect `/winterbound log`.
- **Migration:** `schema` is 2. `wbMigrate` upgrades version 1 data in place, adding accomplishments, activities and the log, and leaves totals and entitlements unchanged. An unreadable ledger is never overwritten.
- **Admin:** `/winterbound log` and `selftest` need permission 2 and `resetledger confirm` needs 4. These are developer tools; production servers restore backups instead of resetting.

## Schema3 amendment — 2026-12-01 (ADR-026)

This supersedes earlier first-open-project and direct-contract-reward descriptions. Ambiguous offerings require a project choice; capped automatic routes can fall back with explanation, explicit selections never redirect. `/winterbound contribute <project_id>` is a one-off selection, `/winterbound select <project_id|auto>` sets offering-box preference. Contracts enter the same pending entitlement path as milestones. Reward snapshots and monotonic game-time windows protect ordinary replay. Native insertion saves a delivering intent first; exceptions/interrupted intents are held in review rather than automatically redelivered. Inventory and world physical saves remain non-atomic. Legacy unverified waiting accomplishments migrate to review; applied stable accomplishments stay recorded. All production operations use the shared real-player Survival/Adventure guard and exclude marked developer operations. Future activities must use that guard and a campaign-defined activity ID/point value. Ritual observation no longer awards the mastery accomplishment; own placement plus activation proof is required. See rebuilding-framework-01 for scoped tests and unrun limits.
