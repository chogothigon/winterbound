# Engineering, AE2 and firearms audit (0.9.0)

Status: **static audit of the repository's scripts plus the installed jars** (Create 6.0.8, Crafts & Additions 1.3.3, AE2 15.4.12, Steam 'n' Rails 1.7.3, Slice & Dice 3.6.0, TaCZ 1.2.0-hotfix; jar check 2026-12-02). Not runtime-tested. A recipe showing in JEI is not taken as proof that a machine works.

## Firearm tiers (`kubejs/server_scripts/20_alpha5_integration.js`)

Every default TaCZ gun recipe is rebuilt with Create parts added on top of its own materials:

| Tier | Guns | Added cost | Earliest realistic point |
|---|---|---|---|
| Frontier | 22 pistols, lever/bolt actions, shotguns | 2 iron sheets | first Create press (Apprentice) |
| Workshop | 36 automatic and modern rifles, SMGs, marksman rifles | 2 iron sheets + 1 precision mechanism | brass age (Specialist) |
| Heavy | 12 machine guns, anti-materiel rifles, launchers | 2 sturdy sheets + 2 precision mechanisms | late Create (Expert) |

The gun smith table needs iron sheets and an andesite casing. Damage multiplier 0.6 (ADR-021) and the Blue Skies bullet penalty (ADR-039) are kept.

The precision mechanism can also come from Ars Nouveau's enchanting apparatus (1,500 Source plus a golden sheet), so magic players are not shut out of workshop guns. That route still needs a golden sheet from a Create press, and costs far more Source than a casual mage holds early. Accepted.

Jar check (2026-12-02):

- **All 70 default guns are tiered.** The TaCZ default pack ships exactly 70 gun recipes, and every ID appears in one of the three lists (22 + 36 + 12).
- **Ammunition is not tiered, and that is accepted.** Rounds cost copper, gunpowder and sometimes lapis. .50 BMG also needs a blaze rod, and rockets and 40 mm grenades need iron. Heavy ammunition can be made early but is useless without a heavy gun.
- **Attachments** (104 recipes) keep their own costs. They change handling, not access.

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
| Crafts & Additions, Steam 'n' Rails, Slice & Dice, AE2 | Jar check: across these and Create, the only recipes that output iron or golden sheets are Create pressing, and the only ones that output sturdy sheets and precision mechanisms are Create sequenced assembly. WinterBound's Ars apparatus recipe is the one intended alternative. No bypass. |
| AE2 storage of contribution goods | No effect: each item is valued once, when a player hands it over. |

## Mandatory specialisation

No community project needs engineering, magic, combat or exploration. Every role's routes can be left out and the remaining routes still cover the goal (`Test-Progression` "specialist coverage"; [campaign simulation](campaign-simulation.md)).
