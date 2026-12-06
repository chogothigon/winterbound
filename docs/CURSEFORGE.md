# CurseForge distribution for the private Beta (0.10.0-beta.x)

Updated 2026-12-06. Nothing here has been published: **no CurseForge project exists yet**, and the agent never uploads
or publishes on the owner's behalf. The owner performs every step marked *owner*.

An unlisted project is not access control. CurseForge introduced **Unlisted** projects in April 2026: reachable by direct
link, absent from search, replacing the older Experimental flag ([release notes](https://blog.curseforge.com/platform-release-notes-april-26/),
[April newsletter](https://blog.curseforge.com/curseforge-april-newsletter-windrose-is-here/)). Anyone with the link can
download it, so the Minecraft whitelist stays on.

## Method 1: immediate Beta (direct ZIP)

1. Build the matching pair from one commit (agent): `node tools/Build-ReleaseLock.mjs`, then
   `node tools/Build-ClientExport.mjs` and `node server/Build-Server.mjs --release`. The release record
   (`docs/releases/<version>.md`) names both files, their SHA-256 and the source commit.
2. Keep the exact `dist/WinterBound-<version>.zip` and its hash. The ZIP holds `manifest.json` (CurseForge project/file
   references, no JARs), `modlist.html` and reviewed `overrides/`.
3. Friends (owner shares the ZIP privately): CurseForge app > Minecraft > **Create Custom Profile** > **Import** >
   choose the ZIP. When the app warns that some files "aren't on CurseForge", choose **All Files**; "CurseForge Files
   Only" drops the quests, scripts and configs and the server will not match. Allocate at least 8 GB to the profile
   (the manifest recommends 8192 MB).
4. Alternative: after importing, the owner can use the profile's **Share** (profile code) in the CurseForge app. A
   profile code reproduces the owner's profile as it is *now*; share it only from a freshly imported, unplayed profile
   of the exact version, never from a profile with changed settings.
5. Updating: friends import the next ZIP as a new profile (worlds are on the server, so nothing is lost), or replace
   their profile. The server announces its version at login and in the MOTD.

## Method 2: ongoing Beta (unlisted CurseForge project)

### Before the first submission (open items)

- **ChristmasPack** (inherited resource pack) is not in the export and must not be uploaded until its rights are settled.
- **Overrides review**: every override is WinterBound-authored or a reviewed config of a CurseForge mod
  (`release-overrides.json` records rights evidence per file). No third-party JAR, music or texture is in overrides.
- **Logo**: an original image is required. `branding/` contains WinterBound's generated title art; the owner confirms
  which image to use (400x400 recommended for the project avatar).
- **Restricted mods**: six files have CurseForge's third-party distribution flag off. The CurseForge app installs
  them from the manifest for players; the server owner downloads the four server-side ones by hand
  (`server/README.md`). A submitted pack references them by project/file ID like every other mod.

### Owner steps

1. Import the validated client ZIP of the version into the CurseForge app as a new profile (*Import*, **All Files**).
   Launch it once to the main menu, then quit. Do not change settings.
2. In that profile: **...** > **Export Profile**. Include `config`, `defaultconfigs`, `kubejs`, `resourcepacks`
   (only `winterbound_title`) and the other folders the original ZIP had under `overrides/`; exclude `saves`, `logs`,
   `screenshots`, `options.txt` changes made by the launch, `journeymap` data, `local`, crash reports and caches. Set the
   name `WinterBound` and the version `<version>`. The app writes its own `manifest.json`: do not edit it by hand.
3. Give the app's ZIP to the agent for comparison (`node tools/Compare-CurseForgeExport.mjs <app.zip>` — compares
   every manifest file reference and every override hash against `mods.lock.json`; differences are fixed by
   re-exporting from a corrected profile, never by editing the app's manifest).
4. CurseForge website > **Authors Console** > **Create Project** > Minecraft > **Modpacks**. Name *WinterBound*,
   summary, description (draft in `docs/curseforge/description.md`), logo, category, license (All Rights Reserved for
   WinterBound's own content unless the owner chooses otherwise). Set visibility **Unlisted**.
5. Upload the app-exported ZIP as a file with release type **Beta**, display name `WinterBound <version>`, game
   version 1.20.1, Forge, and the changelog from the release record. Wait for moderation.
6. Share the project link with the testers only. Friends then install it with **Install** in the CurseForge app and get
   updates in the app when a new Beta file is approved.
7. Server: after each approved file, install the server bundle built from the same commit (`server/README.md`, *Upgrades*).

### Versioning rules

- Version sequence `0.10.0-beta.1`, `0.10.0-beta.2`, ... Each client export and server bundle pair comes from one
  source commit and one lock; the release record lists both hashes.
- Keep the previous approved file available (do not archive it) until the next server upgrade has been verified.
- Never update mods to their latest versions automatically; mod changes go through the lock and a new beta number.
- Bundle non-critical fixes into planned betas; ship a beta for a critical fix only.

## Draft project text

See `docs/curseforge/description.md` (project description) and the changelog section of each release record.
Screenshots are taken by the owner in play (the agent does not drive the client for this).
