# Economy pilot — Hearth Coins

Implemented candidate **2026-12-01, 0.4.0-dev** (ADR-027). Exact Lightman's Currency **1.20.1-2.3.0.6**, Forge1.20.1, CF472521/file9048567, Modrinth CmqiNDe3. Required embedded dependencies only MC[1.20.1,1.20.2)/Forge[47,), satisfied. Optional integrations not installed. Publisher SHA1/SHA512 and exact CurseForge mirror bytes agree. [Artifact inventory](inventory/additions.json), [client evidence](testing/economy-01.json).

## Currency and access

Use native LC shops, stock, owner controls, wallets/banking and denominations. Original language overrides call the main chain **Hearth Coins**. Copper1 HC, iron10, gold100, emerald1,000, diamond10,000, netherite100,000; each step is10 of the previous coin. Existing coin textures retained. Piles/blocks represent stored value; packing/unpacking does not issue new money. Chocolate/ancient collector items and vanilla emeralds are not the main Hearth Coin chain; no automatic exchange into it is installed. Frost Tokens remain a future optional accomplishment/cosmetic proposal; Star Fragments remain future campaign state, never ordinary money.

Nothing in survival, ordinary crafting, decoration, food or community participation requires coins. Personal market quests give **no coin rewards**. Player commerce transfers existing money rather than issuing it. Prices are negotiated, not a global fixed commodity buyback list.

## Sources, budgets and sinks

`config/lightmanscurrency-common.txt` disables mint construction, minting, melting, mob/chest coin loot, piglin coin barters, custom coin-paying villagers, seasonal loot replacement and LC-generated structures. Exact embedded mint/melt recipes use those configuration conditions. Bank interest is0; land/forceload purchasing is off. `SeasonalEvents.json` has an authored empty event list, avoiding automatic real-calendar payouts; this is not the later WinterBound advent calendar. No unlimited-stock/persistent trader or automatic salary is configured.

Initial issuance uses schema3 ledger pending entitlements, not direct give commands. All contracts are optional, once per UUID per indicated **loaded game-time** window (one game day =24,000 ticks). They are not real-world daily attendance chores; missing one has no penalty/debt/catch-up requirement.

| Stable contract ID | Goods | Payout | Window |
|---|---|---:|---:|
| daily_bread | 16 bread | 2 HC | 3 game days (short) |
| daily_produce | 32 carrots | 2 HC | 3 game days (short) |
| daily_building | 32 stone bricks | 2 HC | 3 game days (short) |
| daily_workshop | 8 iron sheets | 3 HC | 3 game days (short) |
| daily_source | 4 Source Gems | 3 HC | 3 game days (short) |
| weekly_festive | 8 Confectionery gingerbread men | 6 HC | 7 game days |
| weekly_freight | 12 railway rations (after the railway) | 5 HC | 7 game days |
| weekly_expedition | 16 amethyst shards | 4 HC | 7 game days |

**0.9.0 limits.** The 0.8.0 rules (two daily contracts per 20-minute game day) let one player earn up to 18 HC per hour of play from short contracts alone. Now:

- short contracts (IDs keep the `daily_` prefix) reopen every three game days, about one real hour;
- a player can fill at most two different short contracts per short window;
- all contract pay is capped at **18 HC per player per seven game days** (about 2 h 20 min of play), whatever the mix.

The worst case is therefore about 7.7 HC per player-hour, and a 70-game-day run in `Test-Progression` confirms it never exceeds 18 per seven days. A refused contract takes nothing and says which limit applied. Records from before 0.9.0 carry over: a daily record neither blocks nor reopens the longer window. Production and automation cannot bypass the caps.

Sinks are unchanged and optional: coins offered to community projects (1 HC = 1 point, at most 10% of a project), Money Mending, and auction fees. Frost Tokens stay scarce: 23 one-time sources (boss and major-milestone quests, 1-2 each), one entitlement per player per source, and no exchange from coins.

Existing pending rewards retain their snapshots (including the old cookie prototype); only newly earned entitlements use new payouts.

Optional native Money Mending repairs consume1 copper per repaired durability (Infinity surcharge retained). Auctions are configured for a1-HC submission fee and5% final fee, destroyed rather than stored in a reclaimable server tax pool. These are optional convenience/service sinks, not survival gates. **Repair/auction interactions and the newly changed auction effective values remain unrun** until the next client batch. Player shops can fund buy orders, but the budget must be deposited by the owner; no infinite NPC farmable-goods buyback is installed.

## Working example and tutorial

The new7-quest [market chapter](../questbook/chapters/o_craft_market.json) and [Field Guide payment entry](../questbook/chapters/k_field_guide.json) teach this flow. Owning a shelf is described honestly as possession, while stocking/building/trade challenges use explicit self-confirmation without campaign credit or repeatable money.

In a disposable developer world, an operator can run `/function winterbound:m4_market`. It replaces the small test area/inventory and seeds test coins, so it is never a production issuance mechanism. The stall is owned by the invoking player, noncreative, stocked with12 bread (2 bread/1HC) and an8-HC budget for8-plank/1HC buy orders.

1. Normal-use the trader for its customer screen; sneak-use as owner to manage/name/price/restock it.
2. Move loose coins into the shop screen's coin-input slots. Loose inventory coins alone are not a payment. A wallet/bank is an optional alternative.
3. Click the desired offer, read its arrow direction, then check goods, change and remaining stock. Buy orders need both the customer's goods and the owner's funded budget.
4. Never assume an orange warning means incompatibility: it can mean no payment container, missing goods or exhausted stock. The actual client purchase succeeded after coins entered the payment slot.

[Tests](testing/economy-01.json) passed native GUI purchase, seller-side transfers, finite stock/refusal, full-inventory coin contract and save/title/reopen. Stored balance12 copper, ownership, planks16/bread0 and delivered coin2/history persisted. **One identity self-shop only**; separate-player permissions/theft/concurrency are deferred. Wallet/bank UI, exchange and current chapter visual/lang review remain open.

## Durability and later acceptance

Pending snapshots, game-time high-water records and stable UUID IDs prevent ordinary repeat/reset claims. Native insertion holds uncertain interrupted deliveries for review rather than automatic duplication. Physical inventory/world save boundaries still are not atomic. Small2–6 HC payouts are intentionally experimental; never promise absolute transaction safety. Multiplayer stabilization must inject crashes at each boundary and test simultaneous players, ownership, inventory/wallet/bank transfers and rollback. No dedicated/headless/multiplayer tests run during this phase.
