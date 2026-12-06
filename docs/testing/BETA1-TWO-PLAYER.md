# Beta.1 two-player acceptance (owner-operated)

Version **0.10.0-beta.1**. Run on the real dedicated server in a **disposable world**, with two real players (A and B)
on CurseForge profiles of exactly the same version, before external friends join. Nothing below has been run yet; each
line is unrun until you record it. Record results in `docs/testing/beta1-mp-01.json` (or tell the agent and it will).

Before starting: `wbctl status` shows `0.10.0-beta.1`; both players are whitelisted; one is operator (the host).

| # | Check | Expected | Result |
|---|---|---|---|
| 1 | A joins, leaves, rejoins | Login line names `0.10.0-beta.1`; no duplicate welcome book or starter sheep on rejoin | |
| 2 | B joins for the first time while A is online | B gets the first-winter grace (no cold damage for 30 min) and the starter sheep | |
| 3 | Personal quests | A completes a quest; B's book does not show it complete (no party) | |
| 4 | Party sharing (optional) | B creates an FTB party, A joins it: completions are shared, **each** claims rewards separately | |
| 5 | Late party join | A third quest completed before A joined still lets A claim its reward once | |
| 6 | Simultaneous Commission offers | Both offer to the same project in the same second near a milestone: the milestone is granted once, no items lost or duplicated | |
| 7 | Delivery and gifts | A finished project's shipment is collected once; each player receives the personal gift once, including after relog | |
| 8 | Claims and graves | A claims chunks; B cannot break or open A's chests; B dies and only B (or allowed party) can open B's grave | |
| 9 | Shops and trading | A sets up a Lightman's Currency trader; B buys; coins and items move once; trader survives restart | |
| 10 | Voice chat | Both hear each other (Simple Voice Chat, UDP port open); proximity fades with distance | |
| 11 | Combat and friendly fire | Better Combat swings and TaCZ shots render for the other player; with PvP on, hits between non-party players apply; party friendly-fire follows the FTB setting you choose (record it) | |
| 12 | Save and restart | `wbctl restart`; inventories, quest progress, claims, ledger totals and the campaign profile are unchanged | |

Then the **siege safety test** (disposable world only; never in the long-term Beta world until this passes):

| # | Check | Expected | Result |
|---|---|---|---|
| S1 | Approve a Star Ward site; place a chest, a barrel, a station and a ward block inside the arena and a chest and some dirt **outside** the 48-block circle | | |
| S2 | `/winterbound night prepare standard`, `start`; let sapper creepers explode near each placed block | Ordinary blocks inside the arena can break; chests, barrels, stations, the ward and **everything outside** survive | |
| S3 | A bystander (B) outside the arena during the event | Takes no event damage; is not counted as a participant | |
| S4 | Stop the server mid-wave, restart | The event is interrupted safely and can be resumed or abandoned; no stray event mobs keep fighting | |

Afterwards: read `data/logs/latest.log` and `logs/kubejs/server.log` for `ERROR` lines, and keep them for the agent.
