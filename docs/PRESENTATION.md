# WinterBound presentation: branding, menu, loading, audio and presets (0.8.0)

Updated 2026-12-02. Implements part of [design/PRESENTATION-BRIEF.md](../design/PRESENTATION-BRIEF.md). Nothing here has been inspected in a running client yet (Computer Use unavailable); treat every item as **static, unverified on screen**.

## Branding (original)

All artwork is drawn in code by [tools/Build-Branding.mjs](../tools/Build-Branding.mjs): no third-party art, fonts or photos. Palette: pine green, cranberry, parchment, brass, snow white. `--check` runs in `tools/validate.mjs`.

| Asset | File | Use |
|---|---|---|
| Wordmark (in the vanilla 256x64 logo slot) | `kubejs/assets/minecraft/textures/gui/title/minecraft.png` | Replaces the Minecraft logo on the title screen |
| "Christmas Edition" ribbon (128x16) | `kubejs/assets/minecraft/textures/gui/title/edition.png` | Replaces the edition line under the logo; an inherited resource pack higher in the list may still override it |
| Snowy village at dusk (1281x720) | `kubejs/assets/loadingbackgrounds/textures/gui/backgrounds/winterbound_village.png`, `branding/winterbound_menu_village.png` | Loading Backgrounds image; menu background candidate |
| Star-and-pine emblem (32, 128) | `branding/winterbound_emblem_*.png` | Pack icon and documentation |
| Wordmark, transparent (512x128) | `branding/winterbound_logo.png` | Documentation |

Tagline: *Build together. Brave the winter. Restore Christmas.*

## Main menu

FancyMenu 3.8.1 is installed but has **no inherited layout** (the `customization` folder is empty), so the menu is vanilla plus the inherited ChristmasPack panorama and edition texture. The WinterBound wordmark now replaces the logo through the vanilla resource path, which keeps every standard button (Singleplayer, Multiplayer, Mods, Options, Quit, accessibility and language). A FancyMenu layout using the village scene as background is the next step, but it must be built and checked on screen (its layout format is version-specific), so it is deferred until client access is available.

Inherited items to retire before release: the ChristmasPack panorama (third-party art, rights unrecorded) and its edition texture.

## Loading screens and tips

Loading Backgrounds 2.0.0 shows `winterbound_village.png`. Tips 12.1.8 shows eleven original WinterBound tips (`kubejs/assets/winterbound/tips/*.json`, text in `kubejs/assets/winterbound/lang/en_us.json`) covering warmth, the questbook, optional crafts, community projects, personal versus shared progress, optional expeditions, shops, skill trees, the advent calendar, Christmas crafting and waiting rewards. Vanilla tips from the Tips mod remain.

## Audio rights review

| Source | Content | Finding | Recommendation |
|---|---|---|---|
| Christmas Music Discs 1.3 (mod) | Discs of well-known songs ("White Christmas", "Feliz Navidad", etc.) | Code is AFL-3.0; recordings and compositions are not covered by that licence and no rights evidence is recorded | **Release blocker (proposed):** exclude from the release selection unless rights are documented |
| "New Year and Christmas music pack" (resource pack, 396 MB) | Replaces menu and game music | Third-party recordings, rights unrecorded; very large | Exclude from release defaults |
| "Christmas Background Music" (resource pack) | Replaces game music | Rights unrecorded | Exclude from release defaults |
| Immersive Melodies (mod) | Instruments players play themselves | Mod-provided samples under its licence | Keep |
| WinterBound event sounds | Vanilla sound events only (bells, chimes, beacon, amethyst) | No new audio files | Keep |

No player-facing music is distributed by WinterBound itself. Players keep ordinary volume controls.

## Client presets (proposed, not measured)

The installed renderer stack is Embeddium 0.3.31, Oculus 1.8.0, ModernFix, FerriteCore, EntityCulling and ImmediatelyFast. Shader packs present: Complementary Reimagined/Unbound r5.6.1 with generated Euphoria Patches 1.7.4 and 1.7.8, BSL 8.4 and Pastel. The active selection uses Euphoria **1.7.4** while the installed patcher is **1.7.8**: Cozy should select `ComplementaryReimagined_r5.6.1 + EuphoriaPatches_1.7.8` once checked on screen.

| Setting | Cozy (capable PCs) | Performance (default for fresh installs) |
|---|---|---|
| Shaders | Complementary Reimagined + Euphoria 1.7.8 | Off |
| Render / simulation distance | 12 / 10 | 8 / 6 |
| Particles | All | Decreased |
| Graphics | Fancy | Fast |
| Shadow distance | 32 chunks max | n/a |

Shaders stay optional. Presets will be applied only by explicit player choice and never overwrite saved settings; frame-time, memory and load-time measurements in a fixed scene (village, small Create factory, Longest Night wave) are still required before either preset is called supported.
