# WinterBound integration layout

Milestone 2 batch 1 installs KubeJS Forge 2001.6.5-build.26, Rhino Forge 2001.2.3-build.10 and LootJS Forge 1.20.1-2.13.1. Runtime execution remains untested at this checkpoint.

Use startup_scripts/ for item registration, server_scripts/ for server-authoritative recipes, loot and contracts, client_scripts/ for presentation, assets/winterbound/ for original client assets, and data/winterbound/ for data-driven content. Add files to release-overrides.json only after provenance and side review.

Personal progression and the shared campaign require the prototype described in ../docs/PROGRESSION-PROTOTYPE.md before production implementation.

Original smoke examples register winterbound:workshop_sample, add a paper/snowball crafting recipe, replace the vanilla compass's iron input with the Forge iron tag, and add a valueless sample to snow-block loot. This is not a production currency, reward ledger or progression gate. See ../docs/M2-FRAMEWORK-CHECKPOINT.md for exact testing steps.
