# Presentation and polish — brief for the milestone after 0.7.0

Proposal, 2026-12-02. Starts once Christmas Reborn gameplay is complete and Act V/VI have passed client acceptance. Goal: WinterBound looks and sounds like one original pack from the first launch to the final ceremony. No gameplay rewrites.

## Visual direction

Pine green, cranberry red, warm parchment and brass, with snow white for highlights. Soft, hand-drawn pixel art at Minecraft's native resolution; no photographic or high-resolution assets. Every asset is original or carries a recorded licence; nothing is copied from other packs, The Christmas Chronicles or commercial artwork.

## Work items

| Area | What to deliver | Notes |
|---|---|---|
| Logo | Original WinterBound wordmark and a small star-and-pine emblem (PNG, several sizes) | Used on the menu, loading screen and pack icon |
| Main menu | Background panorama of a WinterBound village at dusk, logo, tidy button set | Through an installed menu/config mod only if already present; otherwise resource-pack panorama |
| Loading screens | Pack icon, a few original tips in festive tone | Remove inherited Christmas Chronicles branding and tips |
| Questbook | Chapter icons consistent across groups, a parchment/brass theme, chapter backgrounds where FTB Quests supports them | Builds on the existing theme file; no in-game editor |
| Items and trophies | Review all original textures for a consistent palette; upgrade keepsakes and trophies (lantern, medal, ribbon, keepsake, cup, rosette, plaque, topper) | Keep `tools/Build-Textures.mjs` as the source of truth, or move to committed PNGs with provenance |
| Interface accents | Festive tooltip and advancement-frame colours where supported by installed mods | No new UI mod unless already installed |
| Music and sound | Curate which festive music and ambience play by default; confirm licensing of any inherited music discs before release | Original sound effects only where needed |
| Shaders and performance | Two documented presets: "Cozy" (shaders on, for capable PCs) and "Performance" (no shaders, reduced particles) | Uses installed shaderpacks; measured frame times recorded |
| Keybindings | Final defaults reviewed for conflicts (skills, quests, guns, magic, backpacks) | Existing keymap tool and `config/winterbound/keymap.json` |
| First launch | Welcome screen text, questbook opens to Welcome, sensible defaults for difficulty and HUD | No account or network prompts |
| Branding cleanup | Remove remaining inherited Christmas Chronicles names, logos and links from configs, menus and tips | Record each change |
| Language | One consistent player-facing voice: festive, warm, plain English; no developer terms in quests, items or messages | Review all quest text and command messages |

## Acceptance

Screenshots of the menu, loading screen, questbook chapters and keepsakes in both presets; a clean first launch on a fresh instance; frame-time notes for both presets; a branding search showing no inherited names; rights record for every new asset.
