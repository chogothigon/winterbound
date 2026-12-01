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
| daily_bread |16 bread |2 HC |1 game day |
| daily_produce |32 carrots |2 HC |1 game day |
| daily_building |32 stone bricks |2 HC |1 game day |
| daily_workshop |8 iron sheets |3 HC |1 game day |
| daily_source |4 Source Gems |3 HC |1 game day |
| weekly_festive |8 Confectionery gingerbread men |6 HC |7 game days |
| weekly_expedition |16 amethyst shards |4 HC |7 game days |

Maximum issuance is12 HC per game day plus10 per seven-day window if one player performs every role; production/automation cannot bypass the caps. Rates are a small experimental starting budget, not a fully balanced100-hour economy. Existing pending rewards retain their snapshots (including the old cookie prototype); only newly earned entitlements use new payouts.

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
