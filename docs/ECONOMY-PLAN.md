# Economy plan: Hearth Coins (proposal, 2026-12-01)

Status: **plan, not installed.** A justified plan rather than a pilot in 0.3.0. The ledger's reward handling has passed singleplayer logic and client tests, but its residual save-boundary risk (see [PROGRESSION-PROTOTYPE.md](PROGRESSION-PROTOTYPE.md) "Ledger rules") means valuable repeatable currency rewards should wait for the multiplayer stabilization phase.

## Candidate

**Lightman's Currency** for Forge 1.20.1: latest `1.20.1-2.3.0.6` (Modrinth, 2026-10-03, two optional dependencies only). It provides player-owned shops (traders), ATM/bank accounts, coin denominations, a wallet, and network traders. Using it means WinterBound adopts established shop mechanics instead of writing its own banking. Pin the exact file and hash at install time, following the alpha.5 batch process.

## Design

| Currency | Purpose | Source | Sinks |
|---|---|---|---|
| **Hearth Coins** (Lightman's coins, renamed through lang/resource override or used as-is) | Everyday trade between specialisations | Player shops; small capped contract rewards (daily bread contract pays coins instead of cookies) | Player shops, market stall rent (optional), decorative purchases from a community vendor |
| **Frost Tokens** (WinterBound item) | Advanced optional challenges | Mastery quests, boss expeditions, festival competitions (once per ID) | Cosmetic and convenience rewards only |
| **Star Fragments** (WinterBound item) | Story progression | Community activities in Act IV | Campaign projects only; never tradeable for power |

## Rules

- No unrestricted minting: disable Lightman's coin-minting machine recipes, or limit them to a community project reward. Coins enter the world only through capped contracts and quest rewards.
- No infinite NPC buyback. A community vendor may sell decorations for coins but never buys farmable goods.
- Player shops are the main loop: a Hearth player sells meals, an engineer sells sheets, a mage sells source gems.
- Contract rewards stay capped per player per game day through the ledger's existing contract windows.
- Nothing in ordinary crafting, survival, food, building or the campaign requires coins.

## Pilot steps (next milestone)

1. Install the pinned Lightman's Currency file. Review its config: minting, wallet, ATM and default loot drops (turn passive mob and chest coin drops off).
2. Switch `daily_bread` to pay 2 copper-equivalent coins, still capped once per player per game day.
3. Add one community vendor selling decorations (a trader block set up by an operator).
4. Add a Field Guide quest that teaches setting up a player shop.
5. Client-test buying, selling, stock and reconnecting. Record multiplayer shop permissions and theft protection for the server phase.
