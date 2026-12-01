# Optional skills plan (proposal, 2026-12-01)

Status: **plan, not installed.** The engine was evaluated; no prototype was installed in 0.3.0.

## Current state

- `default_skill_trees-1.1.jar` and `puffish_attributes-0.8.0` are installed (inherited). `default_skill_trees` contains only Puffish Skills data (mining and combat trees). The Puffish Skills engine itself is **not** installed, so these trees do nothing today.
- Candidate engine: **Pufferfish's Skills** for Forge 1.20.1, latest `0.19.2` (Modrinth `skills`, 2026-10-08).

## Recommendation

Do not ship the inherited combat/mining trees: they reward combat XP and multiply damage, which would push noncombat players toward fighting. Replace them with WinterBound-authored data when the engine is installed. Quarantine `default_skill_trees` in that same batch.

| Role | Gains experience from | Example perks (modest, capped) |
|---|---|---|
| Builder | Placing blocks, crafting decorative blocks | Reach +0.5, faster scaffolding |
| Farmer and chef | Harvesting crops, cooking meals | Small chance of extra harvest, longer food buffs |
| Engineer | Crafting Create components | Slight mining speed, belt/goggle convenience |
| Explorer | New chunks and structures visited | Cold-resistance comfort, faster sled |
| Warrior | Defeating hostile mobs | Small armor or knockback resistance (no large damage multipliers) |
| Gunsmith | Crafting firearms and ammunition | Faster reload |
| Magician | Casting spells, imbuing | Small mana or Source discount |

Rules:

- Every role is optional and gains experience from its own activity; there is no shared combat experience.
- No perk is required for decorations, food or the campaign.
- Perks are capped at about 10% each, with free respec and refunds.

## Prototype steps (next milestone)

1. Install the pinned Pufferfish's Skills file and quarantine `default_skill_trees`.
2. Author two trees, Farmer and Builder, as WinterBound data packs.
3. Client-test experience gain, perk effects, respec and save/reload.
