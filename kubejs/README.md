# WinterBound integration layout

Milestone 2 batch 1 installs KubeJS Forge 2001.6.5-build.26, Rhino Forge 2001.2.3-build.10 and LootJS Forge 1.20.1-2.13.1. Runtime execution remains untested at this checkpoint.

Use startup_scripts/ for item registration, server_scripts/ for server-authoritative recipes, loot and contracts, client_scripts/ for presentation, assets/winterbound/ for original client assets, and data/winterbound/ for data-driven content. Add files to release-overrides.json only after provenance and side review.

Personal progression and the shared campaign require the prototype described in ../docs/PROGRESSION-PROTOTYPE.md before production implementation.

The Milestone 2 smoke examples (workshop sample item, recipe and snow-block loot) were retired in 0.8.0; the compass iron-tag edit lives on in server_scripts/05_compat_recipes.js. Developer probes (90_dev_probe.js) are inert unless a world has the wb_dev objective; local fixtures (91_, 92_) are gitignored and never released.
