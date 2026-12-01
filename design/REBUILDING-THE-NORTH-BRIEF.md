# WinterBound — 0.4.0: Rebuilding the North

The latest development work has been independently reviewed and the direction is approved.

Repository: https://github.com/chogothigon/winterbound

Active development branch: claude/project-thread-nhqvuo

Continue from 0.3.0-dev, The Last Hearth. Preserve the existing branch strategy; main remains intentionally unchanged.

Read AGENTS.md, docs/HANDOFF.md, docs/PROJECT_STATUS.md, docs/ROADMAP.md, docs/DECISIONS.md, docs/PROGRESSION-PROTOTYPE.md, docs/ECONOMY-PLAN.md, docs/SKILLS-PLAN.md, docs/QUESTBOOK-STYLE.md, and the original design specification.

The existing 64-quest, 12-chapter questbook and community ledger are approved as provisional foundations.

Proceed toward version 0.4.0, titled Rebuilding the North.

## 1. Primary objective

Expand WinterBound from an introductory progression experience into a deep, interconnected Christmas sandbox.

We now have most of the major gameplay mods and technical frameworks required. Focus on making those systems meaningful.

The primary deliverables are:

- Extensive intermediate specialization progression.
- A functioning player economy.
- Optional character skill progression.
- More community projects.
- Practical cross-mod integration.
- Meaningful automation and manufacturing.
- Expanded festive and casual gameplay.
- Better tutorials and visual questbook quality.

Target approximately 150–180 total meaningful quests by the end of this milestone, including the existing 64.

The quest count is a flexible target, not permission to generate filler.

## 2. Standing development requirements

Continue following the established workflow:

- No dedicated-server runtime testing.
- No headless server testing.
- No Proxmox or LXC deployment.
- No multiplayer runtime testing.
- No routine server package rebuilds.
- Record deferred multiplayer acceptance requirements.
- Use integrated singleplayer, disposable worlds and automated logic tests.
- All current worlds are disposable.
- Avoid unnecessary full-instance backups.
- Do not preserve inherited Christmas Chronicles content merely because it was inherited.
- Make reversible decisions independently.
- Prioritize actual gameplay over excessive documentation and infrastructure.

Do not block development because intentionally deferred multiplayer tests remain outstanding.

## 3. Address the independent code review findings

Before substantially expanding the campaign and questbook, make targeted improvements to the existing framework.

### Quest ID scalability

The current chapter allocation uses one hexadecimal digit and is nearly exhausted.

Expand the ID allocation scheme so additional chapters can be added without changing any existing quest, task, reward, group or chapter IDs.

Maintain explicit retired-ID protection.

Update the builder to validate the expanded allocation scheme, including correct separation of quest, task and reward ranges.

Do not regenerate existing IDs.

### Questbook validation

Make community mirror validation data-driven.

The current generator recognizes only the Last Hearth, Winter Market and Great Bakery ledger tags.

Validate future community projects against the actual campaign definitions, including:

- Stable project and milestone IDs.
- Correct community custom-task references.
- No personal prerequisites for shared community progress.
- No duplicate community quest rewards.
- Valid campaign and quest dependency graphs.
- Appropriate task and reward IDs.
- Unavailable or misspelled registry references.
- Obsolete generated chapter files.

Investigate validating advancement, entity, dimension and stat references in addition to item references.

Keep this practical and reuse the existing tooling.

### Contribution routing

The current offering logic selects the first open project accepting an item, even if the player's daily route cap prevents that contribution.

Improve this behavior.

Allow either explicit project selection or an understandable automatic fallback to another eligible project.

Give players useful information about which project accepts their items and why a contribution was refused.

Do not silently consume goods for an unintended project.

Retain the ability to contribute from individual homesteads.

### Reward and contract handling

Daily contract rewards currently bypass the full-inventory pending-entitlement mechanism used by community milestones.

Unify contract and milestone reward handling where practical.

Improve eligibility, full-inventory handling, duplicate prevention and reconciliation before introducing repeatable currency payouts.

The existing ledger is still subject to potential inventory/world save-boundary inconsistencies. Do not claim absolute transaction safety without supporting evidence.

Keep the initial monetary rewards low and bounded. Record remaining crash-consistency scenarios for final multiplayer stabilization.

### Accomplishment eligibility

Apply appropriate player eligibility rules to specialization accomplishments and future community activities.

Prevent creative mode, spectators, fake players, repeated quest resets and developer operations from generating unintended production rewards or campaign credit.

Review pending accomplishments and how they are reconciled when projects unlock.

Ensure completing a quest never creates repeatable campaign credit through changing teams or resetting progress.

### Meaningful task detection

Review existing custom tasks.

Standing near an active ritual may reasonably demonstrate observing magic, but it does not necessarily establish that the player created and operated the ritual.

Ensure task descriptions and actual completion criteria agree.

Use shared demonstrations for tutorials and stronger activity-based requirements for mastery.

Avoid expensive continuous world scans or unnecessary per-player polling.

## 4. Implement the economy pilot

Proceed with the existing Lightman's Currency plan.

Research and pin the exact compatible Forge 1.20.1 release and dependencies.

Install it as a small isolated client-tested batch.

The intended everyday currency is Hearth Coins.

Evaluate how best to represent Hearth Coins through existing Lightman's Currency denominations, names, textures and configuration rather than implementing a redundant banking framework.

Establish:

- Player-owned shops.
- Market stalls.
- Buying and selling.
- Currency denominations.
- Wallets or banking where useful.
- Practical trading between different specializations.
- Limited currency sources and meaningful sinks.

Prepare an actual demonstration of a working market stall and trader.

### Currency balance

Disable or restrict unrestricted minting and passive income sources.

Review:

- Coin minting and melting.
- Mob and chest coin drops.
- Existing default recipes.
- Unlimited-stock traders.
- Currency exchanges.
- Potential arbitrage loops.
- Repeatable quest rewards.
- Shop permissions and stock handling.

Do not allow players to generate unlimited money through trivial crafting or NPC buyback loops.

Player-to-player commerce should be the primary economic loop.

For initial currency issuance, use modest quest rewards, capped contracts and other deliberately controlled sources.

Only enable monetary contracts after the reward-delivery path has received appropriate improvements.

If valuable rewards remain unsafe, use a low-value experimental economy and clearly label the residual risk rather than blocking shop and quest development.

### Currency purposes

Maintain our proposed distinction:

- Hearth Coins: ordinary trade and purchases.
- Frost Tokens: advanced accomplishments, cosmetic rewards and optional challenges.
- Star Fragments: storyline and community progression, not ordinary money.

Do not require currency for basic survival, ordinary crafting, decorations or campaign participation.

## 5. Implement optional skill progression

Proceed with the existing Pufferfish's Skills plan.

Install the exact compatible version and review the existing Pufferfish Attributes dependency.

Quarantine the inherited Default Skill Trees when replacing it.

Do not use a combat-focused global experience system.

Begin by implementing two functioning skill trees, preferably Farmer and Builder.

If these pass their client tests, expand into the remaining roles where supported by reliable APIs:

- Farmer and chef.
- Builder.
- Engineer.
- Explorer.
- Warrior.
- Gunsmith.
- Magician.

### Skill design principles

Each role should gain progress through its own relevant activities.

Casual players should not need to fight mobs to improve their building or farming capabilities.

Skills should emphasize:

- Convenience.
- Utility.
- Modest efficiency improvements.
- Meaningful specialization decisions.
- Interesting gameplay alternatives.

Avoid large damage multipliers, unlimited production loops and stacking bonuses that trivialize progression.

The skill system must be optional.

Do not gate ordinary crafting, decorative blocks, food or community participation behind skill levels.

Support practical respec and refunds where available.

Test gaining experience, unlocking perks, actual perk effects, respec and save/reload.

Do not invent unsupported skill effects. If a proposed perk is not feasible through existing APIs, substitute a supported alternative.

## 6. Expand specialization progression

Extend the existing personal chapters into intermediate and advanced branches.

Use the progression structure:

- Introduction.
- Apprentice.
- Specialist.
- Expert.
- Mastery.

Not every chapter needs to reach mastery during this milestone, but each should provide a substantial and recognizable gameplay path.

### Engineering and automation

Build an extensive Create-centered engineering tree.

Include relevant progression through:

- Water wheels and other mechanical power.
- Stress capacity.
- Rotation speed.
- Mechanical presses.
- Mixers and basins.
- Crushing and processing.
- Brass machinery.
- Deployers.
- Mechanical crafting.
- Precision mechanisms.
- Steam power.
- Item transport and distribution.
- Create trains.
- Festive factories.

Introduce practical production objectives rather than arbitrary machine inventories.

Examples:

- Automate iron sheet production.
- Create a chocolate production line.
- Manufacture festive treats.
- Process and package supplies.
- Connect two useful locations by railway.

Integrate engineering output into community projects, player trading and advanced equipment recipes.

Evaluate remaining Create addons individually only where they provide a missing meaningful capability.

### Storage and logistics

Create a dedicated progression path for storage.

Teach:

- Sophisticated Backpacks.
- Sophisticated Storage.
- Existing conventional storage solutions.
- Automated item sorting.
- Create logistics.
- AE2 powered networks.
- Storage cells.
- Terminals.
- Advanced autocrafting.

Evaluate Functional Storage if it improves bulk storage and factory integration.

Digital storage should remain an advanced convenience, not a requirement for casual gameplay.

Prepare a functioning AE2 demonstration.

### Farming, cooking and restaurants

Expand Hearth into a comprehensive noncombat specialization.

Include:

- Crop collections.
- Reliable winter farms.
- Livestock.
- Food preparation tools.
- Farmer's Delight cooking.
- Croptopia variety.
- Warm beverages.
- Bakeries.
- Christmas desserts.
- Restaurant-style food service.
- Large festive meals.
- Automated food processing.
- Player-owned food shops.

Develop meaningful optional mastery challenges for chefs and farmers.

Evaluate duplicate foods and ingredients, ensuring that useful alternatives remain interchangeable where appropriate.

Provide additional ways for food-focused players to contribute to every major community stage.

### Architecture and decoration

Expand architecture into a genuine specialization.

Include:

- Building material palettes.
- Chipped and other decorative systems.
- Furniture.
- Roofing.
- Windows.
- Lighting.
- Winter cottages.
- Village infrastructure.
- Market stalls.
- Christmas trees.
- Festive interiors.
- Large community construction projects.

Use collection, creative and building challenges where appropriate.

Do not represent owning building blocks as proof that a large structure has been completed.

Use honest self-confirmation tasks or future judged community challenges when automatic detection is impractical.

### Magic and sorcery

Expand Ars Nouveau and Iron's Spells progression.

Include:

- Spell creation.
- Spellbook tiers.
- Source production.
- Magical farming.
- Rituals.
- Familiars.
- Starbuncle transport.
- Magical item processing.
- Healing.
- Support.
- Combat spell progression.
- Advanced spell customization.

Evaluate Ars Creo and other integrations where they add a meaningful connection to engineering.

Magic should remain valuable to builders, farmers and support-oriented players.

Avoid requiring combat grinding to access every useful spell.

### Steel and medieval combat

Expand the existing melee specialization.

Include:

- Weapon classes.
- Shields.
- Armor.
- Reach and combat styles.
- Steel manufacturing.
- Equipment customization.
- Adventure equipment.
- Rare weapon discoveries.
- Exploration-based upgrades.

Resolve missing or unobtainable Epic Knights metal ingredients where relevant.

Review overlapping armor and weapon progression.

Advanced equipment should provide meaningful choices rather than simply making earlier equipment irrelevant immediately.

### Powder and gunsmithing

Expand the in-game firearms specialization around the established TaCZ and Create integration.

Include:

- Frontier equipment.
- Intermediate manufacturing.
- Workshop-tier equipment.
- Attachments.
- Resource and ammunition management.
- Equipment maintenance where supported.
- Range challenges.
- Advanced equipment progression.

Keep this entirely optional and within Minecraft gameplay.

Do not make firearms the default answer to every encounter.

Preserve the distinctions between melee, traditional ranged combat, firearms and magic.

### Wildlife, pets and companionship

This area remains underrepresented in the current questbook.

Create a dedicated chapter exploring the actual installed animal and companion mods.

Include meaningful objectives involving:

- Discovering wildlife.
- Taming companions.
- Caring for pets.
- Animal collections.
- Mounts and transportation.
- Winter animals.
- Breeding and animal habitats.
- Decorative or companion-related challenges.

Do not invent behaviors or item IDs. Inspect the installed content.

This should be a viable casual progression path independent of combat or engineering.

## 7. Expand Christmas Spirit

Christmas must remain central to the identity of WinterBound.

Develop more extensive festive gameplay through the installed Christmas mods.

Include appropriate mechanics for:

- Christmas trees.
- Gift wrapping.
- Gift exchanges.
- Festive lights.
- Decorative collections.
- Holiday foods.
- Gingerbread.
- Candy canes.
- Chocolate.
- Music.
- Sledding.
- Snow activities.
- Winter-themed crafting.
- Village decoration.
- Optional collection challenges.

Introduce useful original recipes where existing Christmas content lacks meaningful integration.

Consider a small original toy-production or gift-manufacturing chain connecting casual crafting and advanced automation.

Provide simple manual recipes for casual players and more efficient automation routes for engineers.

Do not force advanced factories on players who only want to decorate and enjoy Christmas.

## 8. Extend the community campaign

Complete the Rebuilding the North section of the campaign.

Retain the existing:

- Last Hearth.
- Winter Market.
- Great Bakery.

Implement the Northern Railway project using the existing campaign architecture.

Consider beginning the Observatory or Santa's Workshop preparation if it provides a natural transition into subsequent acts.

Each project must support meaningful contributions from several roles.

For example, Northern Railway contributions might include:

- Engineered railway materials.
- Construction supplies.
- Food for workers.
- Lighting and decorations.
- Relevant magical support.
- One-time personal transportation accomplishments.

Do not require every player to master Create trains.

Community milestones should create tangible benefits or a strong sense of collective accomplishment.

Begin designing meaningful milestone unlocks beyond simple item rewards, including:

- New community recipes.
- Cosmetic trophies.
- Community shop inventory.
- Additional projects.
- Optional activities.
- Infrastructure improvements.

Avoid globally locking ordinary mod content behind campaign progress.

Review material contribution exchange rates based on acquisition effort and automation potential.

Ensure cheap farmable materials do not trivialize the entire campaign.

## 9. Expand contracts and challenges

Move beyond the single prototype bread contract.

Implement a small, balanced set of repeatable gameplay contracts.

Examples:

- Bakery deliveries.
- Building supplies.
- Workshop components.
- Magical ingredients.
- Festive treats.
- Agriculture supplies.
- Exploration-related deliveries.

Include daily and longer-term contracts where practical.

Distinguish recurring game-time contracts from future real-world advent calendar events.

Contracts should be optional opportunities, not mandatory chores.

Use capped rewards, stable identifiers and reliable eligibility checks.

Avoid creating systems that encourage repetitive grinding or require everyone to log in daily.

Make missed contracts nonpunitive.

Test save/reload, repeated claims, insufficient inventory, contract rollover and reward delivery.

## 10. Improve tutorials and demonstrations

The repository repeatedly identifies missing practical demonstrations.

Resolve as many as feasible during this milestone.

Prioritize:

- A functioning Confectionery production line.
- Slice & Dice with a valid tool and recipe.
- A working Create train between two stations.
- A powered AE2 storage network.
- Ars spell creation.
- Starbuncle transportation.
- Iron's spell selection.
- Shield blocking and melee mechanics.
- A functioning player shop.
- Skill-tree progression.

Prepare these in disposable demonstration worlds or original reusable setup functions.

Link relevant demonstrations into the Field Guide.

Avoid merely telling the user to figure out a complex machine.

Where automated interaction is insufficient, prepare the complete setup and provide a short, precise manual test.

Do not repeatedly pause development for optional tests that require human input.

## 11. Continue adventure and combat balancing

Perform representative live encounter tests when practical.

The earlier stationary-boss damage gallery does not establish encounter balance.

Review weapon, armor and magic progression using representative live enemies.

Record:

- Damage effectiveness.
- Ammunition and mana consumption.
- Boss immunities.
- Progression-breaking equipment.
- Useful differences between combat styles.
- Loot quality.

Do not spend excessive time balancing every boss yet.

The next major adventure-focused milestone will cover deeper dimension progression and encounter design.

## 12. Improve actual questbook presentation

Continue using the existing original WinterBound theme and navigation groups.

Expand chapters carefully rather than creating crowded graphs.

Preserve:

- Personal rounded-square objectives.
- Optional circular discoveries.
- Community diamonds.
- Mastery hexagons.
- Readable dependency lines.
- Meaningful icons.
- Clear chapter introductions.
- Concise instructional descriptions.

Complete the outstanding in-game review of existing chapters where practical.

Ensure new chapter layouts remain readable at normal Minecraft GUI scales.

Use original visual accents, backgrounds and illustrations where supported and useful.

Prefer actual questbook quality over increasing the total number of quests.

Continue researching successful modpacks for inspiration without copying restricted material.

## 13. Quest count target

Aim for approximately 150–180 total meaningful quests.

Suggested approximate distribution:

| Area | Total quest target |
|---|---:|
| Welcome and onboarding | 10 |
| Winter survival | 8 |
| Christmas Spirit | 18 |
| Hearth and cooking | 18 |
| Architecture and decoration | 16 |
| Engineering and automation | 22 |
| Storage and logistics | 10 |
| Sorcery | 18 |
| Steel | 12 |
| Powder | 12 |
| Wildlife and companions | 10 |
| Economy and trading | 7 |
| Community campaign | 9 |
| Field Guide | 6 |
| First expeditions | 6 |

Suggested total: 182.

Adjust these counts according to actual content quality. Do not create repetitive filler to reach the target.

Preserve meaningful optional mastery objectives and multiple ways of progressing.

## 14. Testing and acceptance

Use the existing local development launcher, disposable worlds, automation tools and validation scripts.

The milestone should include actual client evidence for:

- New quest chapters loading correctly.
- Generated quest definitions and stable IDs.
- Representative native and custom quest tasks.
- Community project advancement.
- Improved contribution routing.
- Contract reward handling.
- Functional player trading.
- Optional skill progression.
- Save/reload persistence.
- At least several new cross-mod integration paths.
- Previously working winter, magic and engineering systems.

Continue recording tests that cannot be performed through the current client environment.

All dedicated-server and multiplayer runtime tests remain intentionally deferred.

Do not misrepresent singleplayer tests as proof of multiplayer compatibility.

## 15. Repository synchronization

Update the existing project records.

Maintain:

- AGENTS.md.
- docs/HANDOFF.md.
- docs/PROJECT_STATUS.md.
- docs/ROADMAP.md.
- docs/DECISIONS.md.
- docs/COMPATIBILITY.md.
- docs/RESEARCH.md.
- docs/MULTIPLAYER-ACCEPTANCE.md.
- CHANGELOG.md.
- Questbook source.
- Campaign definitions.
- Mod inventory and provenance.
- Release overrides.
- Testing evidence.

Ensure PROJECT_STATUS.md and ROADMAP.md reflect the actual current implementation rather than retaining obsolete next-step instructions from Alpha.5.

Continue using the existing active development branch.

Commit logical development batches and push reviewed source.

Keep private runtime information, credentials, test worlds and unauthorized third-party assets out of the public repository.

## Final milestone deliverables

The intended outcome of Rebuilding the North is:

- Approximately 150–180 meaningful quests.
- Extensive intermediate specialization trees.
- A functioning economy pilot.
- Functional optional skill progression.
- Expanded festive and casual gameplay.
- Additional community infrastructure projects.
- Balanced repeatable contracts.
- Improved ledger and quest validation.
- Practical tutorials and demonstrations.
- Actual client runtime evidence.
- A coherent transition into the next major adventure and boss progression milestone.

Do not implement the complete Northern Star finale or final advent calendar yet.

Prioritize meaningful playable content. Make reasonable reversible decisions independently and only stop for genuine blockers.

Begin implementation.