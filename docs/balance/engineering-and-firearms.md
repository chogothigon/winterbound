# Engineering, AE2 and firearms audit (0.9.0)

Status: **static audit of the repository's recipes and scripts.** Jar-level recipe checks, marked "needs jar check" below, wait for access to the instance. A recipe showing in JEI is not taken as proof that a machine works.

## Firearm tiers (`kubejs/server_scripts/20_alpha5_integration.js`)

Every default TaCZ gun recipe is rebuilt with Create parts added on top of its own materials:

| Tier | Guns | Added cost | Earliest realistic point |
|---|---|---|---|
| Frontier | 22 pistols, lever/bolt actions, shotguns | 2 iron sheets | first Create press (Apprentice) |
| Workshop | 36 automatic and modern rifles, SMGs, marksman rifles | 2 iron sheets + 1 precision mechanism | brass age (Specialist) |
| Heavy | 12 machine guns, anti-materiel rifles, launchers | 2 sturdy sheets + 2 precision mechanisms | late Create (Expert) |

The gun smith table needs iron sheets and an andesite casing. Damage multiplier 0.6 (ADR-021) and the Blue Skies bullet penalty (ADR-039) are kept.

The precision mechanism can also come from Ars Nouveau's enchanting apparatus (1,500 Source plus a golden sheet), so magic players are not shut out of workshop guns. That route still needs a golden sheet from a Create press, and costs far more Source than a casual mage holds early. Accepted.

Needs jar check:

- **Ammunition and attachments.** These come from TaCZ's own workbench recipes and are not re-tiered. Check that heavy-tier ammunition (.50 BMG, rockets, 40 mm grenades) cannot be made before heavy guns are reachable. If it can, it does no harm without the gun, so this is low priority.
- **Guns added by other packs.** Any gun ID not in the three lists keeps its original recipe. The 0.5.0 count matched the default pack; recount from the installed jar.

## Bosses and projectiles

- **Wither:** bullets now share the arrows' immunity during the armoured phase (ADR-053). This is a narrow fix in the same script. It cancels only bullet damage to the Wither while it is powered.
- **Ignis** already refuses arrows and bullets (observed). **Blue Skies** foreign-gear penalties stay as they are.

## Engineering and AE2

No WinterBound recipe gates Applied Energistics 2. Its own progression (meteorite presses, certus, fluix) is untouched. Reviewed bypass routes:

| Concern | Finding |
|---|---|
| Automation filling community projects | Allowed. Deliveries come from a player, are capped per route per game day and limited by each route's share. Fake players (deployers, crafters, AE2 assemblers) cannot contribute or earn skill experience. |
| AE2 autocrafting Create parts | Precision mechanisms are sequenced-assembly or apparatus recipes, not crafting-grid recipes, so AE2 can only order them from a real Create line. Accepted. |
| Create mixing for Source Gems (lapis + amethyst, heated) | Intended cross-route (engineers need not do magic). One gem per craft, needs a blaze burner. Accepted. |
| Crafts & Additions, Steam 'n' Rails, Slice & Dice | Needs jar check for any alternative route to iron sheets, sturdy sheets or precision mechanisms that skips the press or sequenced assembly. |
| AE2 storage of contribution goods | No effect: each item is valued once, when a player hands it over. |

## Mandatory specialisation

No community project needs engineering, magic, combat or exploration. Every role's routes can be left out and the remaining routes still cover the goal (`Test-Progression` "specialist coverage"; [campaign simulation](campaign-simulation.md)).
