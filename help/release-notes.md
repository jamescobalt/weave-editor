---
layout: layout.njk
title: Release Notes
---

### Version 1.270.0 (Latest)
- **Your Work Is Kept**: Fixed several ways in which edits could be lost or changed without being noticed.
  - **Moving nodes**: Dragging a node, or cutting and pasting it, no longer resets the routing of other nodes. Only routes that the move really breaks are cleared, and buttons keep their labels, colors and sounds. Deleting a node, scene or act also clears the routes that led to it.
  - **Undo**: Undo and redo now cover the whole project, including project settings, appearance, target routing, and acts and scenes. An edit that ends with a click on the canvas can be undone, undo while typing no longer reverts unrelated changes, and undo no longer brings back a project that was open before.
  - **Restore**: Nodes added after a restore or a reload get their own IDs. Previously they could share one with an existing node. Projects that already contain repeated IDs are repaired when opened.
  - **New and opened projects**: The survey link, video feedback and timezone of the previous project no longer carry over.
  - **Backup**: Before a project that was never exported is replaced, the editor asks, also after a reload. If the browser cannot store the backup, a warning offers to export the project. If the editor stops unexpectedly, the backup can be downloaded.
- **Media Folder**: Your own audio, images, videos and captions are now read from a folder on your computer, chosen in Project Settings or in any file field. They play in the preview and are uploaded when publishing. Previously the editor stored only the name of a chosen file. This replaces the Local Project Directory setting, which had no effect.
- **Audio Lengths**: The length of a chosen audio file is measured. Previously your own files counted as 15 seconds, and the listed lengths of the music samples were wrong. Existing nodes keep their length until their file is chosen again or a media folder is chosen.
- **Publishing**: Wipe & Replace now asks for confirmation and checks that every file can be read before anything is cleared. Uploads are retried, and a publish in which files are missing is reported as incomplete, with a list of the files and a way to send only those again. Button sounds are now uploaded too.
- **Interface Language**: The language of the editor can be chosen again in the user menu, and the choice is remembered. The setting had been removed by accident. In Arabic, dragging, pasting and selecting nodes now follow the pointer.
- **Preview**: The countdown, progress bar and captions now include the pause before the audio and use the length in the preview language. A choice takes effect when its node ends, also when it leads to the next scene. Routes to nodes in other scenes are followed, a scene without a first node ends the preview, and scheduled runs start with the first act in every project. Nodes with several buttons and no choice always continue with the first linked button.
- **Editing Fixes**: Delete removes the node that is shown in the inspector. Next Scene can be selected where it is the only option. A chosen file goes to the field and language it was chosen for, and local caption files can be chosen. Project Issues reports routes to nodes, geofences, beacons and barcodes that no longer exist.
- **Security**: Test accounts are no longer part of published builds of the editor, sign-in details and access codes are no longer written to the browser console, and file names in a project file can no longer run code.
- **Development**: Added React types, strict type checking, a browser test suite (`npm run test:e2e`) and automatic checks for every pull request.
- No project schema change in this version.

### Version 1.269.0
- **Photo Settings Are Saved With the Project**: Capture prioritization, JPEG quality and photo resolution from the Target Routing setup are now written to exported and published files as `projectPhotoConfig`, and read back when a file is opened. Previously they were kept only in the browser's automatic backup, so they never reached a file, and opening a project kept the settings of whatever was open before.
  - **Restore**: Restoring the automatic backup now restores its photo settings.
  - **New and sample projects**: Starting a new project, loading the sample project, and returning to the welcome screen now reset photo settings to the defaults (Speed, 0.95, 1080 x 1080).
  - **Older files**: Files exported before this version contain no photo settings and open with the defaults. A setting that is missing or unusable falls back to its default on its own, without affecting the others.
  - No project schema change; `projectPhotoConfig` has been part of the schema since `26.05.26.05.05`.

### Version 1.268.0
- **Schema v26.12.24.06.19: Project ID and Asset Path Rules Enforced**: Published a new project schema that enforces two rules the previous version only described. `projectId` must contain at least one non-whitespace character, and every asset reference (project icon, act, scene and node images, background loops, node audio, captions and photo overlays, including their per-language maps) must be empty, `None`, a `data:` URI, or a path that includes its category folder. A bare filename such as `star.png` is now rejected. Node `displayImage`, which the editor has always exported, is now declared in the schema. No properties were added, removed or renamed.
  - **Upgrade path**: Projects saved with schema `26.06.08.01.47` now show the upgrade dialog when opened. The upgrade assigns a new project ID when the stored one is blank and prefixes any bare asset filenames; a project that already follows both rules only has its schema version changed.
  - **Sample project and docs**: `sample-data.json` and a new `26.12.24.06.19` snapshot carry the new schema version, and the JSON Schemas help page documents the asset path rule and the new version.
  - **Tests**: The two schema checks left open in 1.266.0 now pass, with added checks for each asset field, the per-language maps, and that the schema accepts exactly the paths the editor exports unchanged.
  - **Note for services that read project files**: Exports now carry `schemaVersion` `26.12.24.06.19`.

### Version 1.267.0
- **Project ID Is Kept When a Project Is Opened**: The editor now uses the project ID stored in a file. Previously the ID was never read from an opened or upgraded file, so the editor kept whatever ID the session started with, and publishing an opened project went out under an unrelated ID.
  - **Open and restore**: Opening a file, upgrading an older file, and restoring the automatic backup all keep that project's ID. A file with no ID, or a blank one, is given a new ID.
  - **Test exports**: A file exported to the Test target carries the `-test` suffix on its ID. Opening such a file now restores the production ID, so publishing it to Test again reaches the same test project instead of one ending in `-test-test`, and publishing it to Production reaches the production project.
  - **New and sample projects**: Starting a new project, loading the sample project, and returning to the welcome screen now each assign a new project ID. Previously these reused the ID of whatever project was open before.
  - No project schema change in this version.

### Version 1.266.0
- **Migration, Sample Data and Translation Fixes**: Fixed the defects documented by the test suite added in 1.265.0.
  - **Project upgrades**: Legacy projects (1.0.0 to 1.2.0) tagged through `schemaVersion` are now upgraded instead of being returned unchanged, and a 0.8.0 project without a node list no longer crashes the upgrader. A file tagged with a schema version newer than the app is reported as unrecognized instead of being run through the oldest migrations. `upgradeProject` and `normalizeProjectPaths` no longer modify the project they are given, which previously rewrote per-language asset maps inside live editor state on export.
  - **Upgrade preview**: The upgrade dialog now upgrades a file once and loads exactly what the preview shows. Previously the preview and the loaded project were produced by separate upgrade runs and showed different generated project IDs. A file that cannot be upgraded now opens the invalid-file dialog.
  - **Sample project**: `sample-data.json` and its `26.06.08.01.47` snapshot now store the project icon and photo overlay under their category folders and include the project type, timezone, closed captioning, characters, feedback, photo and local directory settings.
  - **Historical snapshots**: The `26.05.23.07.54` snapshot was a copy of the previous version; it now declares its own schema version and includes the Prelude act. The `26.05.24.18.01` snapshot contained a Photo node, a routing type introduced one version later; that node now uses Assign Node routing. Both snapshots now validate against their own schemas.
  - **Translations**: Added the nine feedback and photo overlay strings missing from Arabic, and translated the feedback strings and the Project ID label in Spanish, Turkish, Hindi, French, Bengali, Portuguese, German, Japanese and Arabic, where they previously appeared in English. The locale JSON files and key list were resynced with the dictionary the app loads.
  - No project schema change. Two schema checks remain open because closing them requires a new schema version: the schema still accepts an empty `projectId` and asset paths without a category folder.

### Version 1.265.0
- **Automated Test Suite for Migrations and Translations**: Added Vitest and 142 automated tests that run with `npm test` alongside the existing schema and locale checks. The tests exercise the project migration code (`detectSchemaVersion`, `upgradeProject`, `normalizeProjectPaths`), upgrade every published sample snapshot and validate the result against the current schema, and check the translation dictionary the app actually loads. Fifteen tests are marked as known defects (`it.fails`) and document existing problems without failing the run: legacy projects tagged through `schemaVersion` are not upgraded, a 0.8.0 project without a node list crashes the upgrader, the migration functions modify their input, Arabic is missing nine interface strings, several feedback strings are untranslated, the locale JSON files have drifted from `src/i18n.ts`, two historical snapshots do not match their own schemas, and the sample project still contains two unprefixed asset paths. No application behavior or project schema changed; the package lockfile was also brought back in sync so `npm ci` works on a clean checkout.

### Version 1.264.0
- **Demo Credentials Panel Removal**: Removed the decorative DEMO CREDENTIALS flow helper card from the Login Screen to finalize the transition to standard active login profiles.

### Version 1.263.0
- **Centralized Admin Subdomain Migration**: Successfully migrated the application from `admin.weave.cleveradventure.com` to a unified parent domain space at `admin.cleveradventure.com`. Re-pointed all backend service pathways (including SSO magic links, API authentication exchanges, reverse proxy integrations, and upload endpoints) yielding unified support across sister applications.

### Version 1.262.0
- **Admin SSO Integration**: Replaced the static Admin portal navigation link with a direct single sign-on (SSO) generator. The application now requests a one-time magic login URL from the backend utilizing the user's active session token, allowing seamless traversal into the Clever Adventure admin space without redundant authentication challenges.

### Version 1.261.0
- **Automatic Dual-Sync (Export to Disk on Web Publish)**: Restored automatic local disk project exports when executing a Web publishing action ("Production" or "Test"). Previously, publishing to the web bypassed the simultaneous creation of the backup JSON file on the local file system. This restoration ensures complete, redundant project security by generating a fresh matching local file backup automatically upon every online synchronization round-trip.

### Version 1.260.0
- **Unreadable App Asset Intercept & Warning Pipeline**: Integrated proactive text/html content validation inside the streaming media fetch pipeline. During project publishing, if an asset is missing or inaccessible (causing the development server or local server to yield a mock 200 OK HTML fallback page instead of real binary data), the uploader intercepts it, prevents corrupt files from being created on S3, and records a warning of skipped assets to show to the user at the completion of the sync.

### Version 1.259.0
- **Recursive Nested Asset Path Standardization**: Fixed Weave's schema migrator to correctly traverse and prepend folder paths to media files inside nested scene nodes (such as node display images and audio files). Additionally, integrated an automatic asset path normalizer that cleans and standardizes any un-prefixed values during both project loading/import structures and project packaging/export. This guarantees that all assets (including built-in sample library selections like `ace-card.jpg` and `skyrocket.png`) consistently reference their relative category mappings (e.g., `backgrounds/ace-card.jpg` and `icons/skyrocket.png`) in exported JSON bundles.

### Version 1.258.0
- **Built-In Reverse Proxy Integration**: Added a server proxy definition to the sandbox development environment (`vite.config.ts`) mapping `/api/desktop/*` requests. Patched `handleExport` endpoints in the application to leverage proxy-relative routing when executing in iframe/sandbox views (such as AI Studio). This fully resolves CORS-related `Failed to fetch` connection blockages during publishing and file upload tasks.

### Version 1.257.0
- **Schema Migration and Verification Bugfix**: Patched standard file validation by registering the newly introduced relative path schema identifier (`26.06.08.01.47`) in the `detectSchemaVersion` helper block. This prevents imported Weave projects that use the latest category-prefix paths from throwing a generic "Invalid File Format" validation error, enabling seamless cross-version upgrading and opening workflows.

### Version 1.256.0
- **Relative Media Pathing & Upload Synchronization Schema Update**: Updated the internal application schema and component trees to natively ingest and persist fully qualified, category-relative file paths. In order to properly structure published media directories and prevent catastrophic S3 asset overwrites (e.g., differentiating identically named files across bot directories and scenes), the export format cleanly stores folder mappings (e.g. `music/funky-loop.wav`). Updated `<SmartFilePicker>` component logic strips visual paths natively, preserving a clean editing UI for the user.

### Version 1.255.0
- **Asset Upload Synchronization API**: Completed the publishing workflow by mapping all project-associated local and library media references (images, audio overlays, background loops, closed captioning VTT files, etc.) to the multipart file manifest endpoint. Implemented a reliable fetch-and-ship recursive pipeline that traverses the project schema, gathers binary blobs via the virtual disk architecture, and sequentially pushes them to S3 alongside detailed live progress status bars and warnings.

### Version 1.254.0
- **Safe Test Target Project Isolation**: Modified project synchronization for the Weave Cloud deployment portal. When publishing a build under the 'Test' option, the payload's `projectId` is dynamically appended with `"-test"` on-the-fly. This isolates draft payloads and prevents accidental overrides of precious live production assets, all while maintaining intact, unmodified local project metadata schemas on disk.

### Version 1.253.0
- **Simplified Manifest Synchronization Payload**: Streamlined the dynamic publishing workflow for the `sync-manifest` API endpoint. Instead of wrapping base64 payload strings and metadata within intermediate nested collections, the actual project configuration JSON is transmitted directly as-is, mimicking local disk exports for clean, lightweight, and efficient remote synchronizations.

### Version 1.252.0
- **Immutable Project ID Serialization**: Added an immutable `projectId` property generated on project creation that uniquely identifies the project schema independent of its access code. This identifier is reliably bound to cross-cloud synchronization payloads and surfaced read-only in the Project Settings interface for auditing. Schema definitions for v26.06.06.23.37 reflect this property alongside updated documentation.

### Version 1.251.0
- **Robust Authentication API Key Mapping**: Extensively updated user session serialization to securely bind user access tokens under any response field name configuration (e.g., parsing `.apiKey`, `.token` direct at Root, or nested inside `.user` attributes). This guarantees the target API endpoint correctly authorized synchronization operations with Weave Cloud.
- **Polished Asynchronous Synchronization & Error Alerts**: Integrated real-time synchronization tracking directly into the Publish dialog. Users are presented with a gorgeous animated visual progress loader, success feedback banners, and elegant, localized custom error dialogues in any selected language in cases of request issues, such as 401 (Unauthorized) errors or network disruptions, preventing native alert dependency blockers.

### Version 1.250.0
- **Manifest Synchronization Logging**: Added comprehensive diagnostic logging for the cloud payload publishing workflow. The complete JSON payload sent to the `sync-manifest` API is now logged to the browser console when publishing to Test or Production environments, significantly aiding in remote debugging and diagnostic efforts related to deployment propagation.

### Version 1.249.0
- **Account Configuration Cleanup**: Removed the discrete user settings modal as environment configuration, access tokens, and localization preferences are now globally managed and seamlessly transported through the core authenticated payload context.

### Version 1.248.0
- **Environment Publishing**: Implemented local and cloud payload deployment workflow based on environment selection. The client now securely exports JSON snapshots of active projects and automatically syncs files directly with internal infrastructure using the `sync-manifest` API upon proceeding via the publishing modal. Tested environment suffixes (`-test`) have also been implemented for local output consistency.

### Version 1.247.0
- **User Menu Hover Persistence**: Implemented a non-blocking hover timeout mechanism to prevent the user menu from flickering or closing prematurely when traversing the cursor from the avatar trigger to the menu container, ensuring a smoother interactive experience.

### Version 1.246.0
- **Auth Payload Debug Logging**: Added browser console troubleshooting logger displaying the full response payload returned by the `/api/desktop/authorize` endpoint during successful authentication attempts.
- **Header Cleanup**: Optimized header layout by removing the vertical divider and its associated whitespace previously situated between the Run/Language split button and the User Avatar menu, creating a cleaner and more streamlined navigation aesthetic.

### Version 1.244.0
- **Robust Avatar Parsing & Multi-Language Support**: Extended profile avatar Url resolution on the Editor client, implementing multiple robust fallback fields (`avatarUrl`, `avatar_url`, `avatar`) to properly extract and display remote admin dashboard avatars. Configured seamless dictionary keys (`ui.admin` and `ui.logout`) in all supported localization languages (English, Spanish, Turkish, Hindi, French, Bengali, Portuguese, German, Japanese, Arabic) to maintain a translation-native user profile dropdown interface.

### Version 1.242.0
- **Polished User Menu & Avatar Selection**: Added a vertical divider after the Run/Language split button and integrated a dynamic user profile avatar component using `avatarUrl` or name initials under fallback conditions. Integrated a responsive popover menu, enabled on hover-state, presenting the user's full name, email, role, and organization name, followed by safe links to the administrative console and an option for secure user logout. Removed the previous static logout button in its stead.

### Version 1.241.0
- **Temporary Password Enforcement**: The editor now enforces mandatory password setup via the `/api/users/change-password` endpoint. If an initial authorization payload flags `user.isPasswordTemporary` as true, the login flow correctly suspends and gates the user through the password requirements schema overlay, ensuring strict system security controls before continuing to the app.

### Version 1.240.0
- **Live API Integration**: Integrated the authorization endpoint (`/api/desktop/authorize`) to validate user credentials against the remote service. Extracted user data, roles, organization status, and license information are now stored securely in the local session state payload. Future secure requests will leverage the `apiKey` for token validation. Upgraded the Publish modal so that users with the `Designer` role or organizations in `Preparation` status are prevented from publishing to the 'Production' target.

### Version 1.239.0
- **Secure Authentication & Password Setup**: Implemented a modern, high-contrast User Login Screen that gates the editor area when no active session exists. Enabled simulated user database storage using SHA-256 secure encryption. Built an interactive Password Requirements reset modal to prompt users logging in with temporary credentials (such as newly provisioned accounts) to create a robust permanent password adhering to strict character requirements, showing live feedback next to met and unmatched checklist items with intuitive checks and crosses.

### Version 1.238.0
- **Image Compositing**: Introduced "Photo Overlay" capabilities to dynamically construct complex visuals in the Mobile Preview. By leveraging this feature from the Display Media tab (available when 'Recently Captured' routing is active), creators can easily select structured `.png` overlays (such as Polaroid frames) to seamlessly integrate and position seamlessly atop variable image assets or recently captured physical surfaces. Output correctly handles responsive resizing via auto container scaling masks.

### Version 1.237.0
- **Refined Feedback Layout Navigation**: Streamlined the layout of multi-choice feedback views by removing the extra Go Back navigation header from sub-view frames, aligning strictly with visual minimalism and requested layout.

### Version 1.236.0
- **Interactive Multi-Choice Feedback Hub**: Resolved an issue where enabling both "Video Feedback" and a "Survey Location" would prevent either action from rendering embedded visual components correctly. Choosing to view the Survey now neatly opens the external survey inside a seamless embedded modal page, while selecting the Video option transitions to an immersive, native video-recording placeholder. Users can easily navigate between both alternatives using a polished, multi-lingual "Go Back" interaction flow.

### Version 1.235.0
- **Persistent Feedback Surface**: Fixed an edge case where the Mobile Preview automatically closed precisely when reaching the end of the workflow, preventing the presentation of the Post Experience Feedback survey. The preview applet now remains persistently open at the conclusion of the experience when feedback is enabled, requiring creators to stop the preview manually utilizing the IDE controls precisely as intended.

### Version 1.234.0
- **Post Experience Feedback**: Added a new settings module to collect user feedback after workflow completion. When the active node path resolves to an end, the mobile preview screen renders configurable Post Experience Feedback interactions. Options included allow creators to toggle between prompting users to take an external Webview survey or record a direct video testimonial upon experience culmination.

### Version 1.233.0
- **Robust Audio Debouncing**: Implemented a global window-level time-based debounce lock (1500ms) for the Welcome Screen audio ident. This safely prevents the "double playback" echo effect caused by event bubbling overlaps (e.g., clicking triggering both app logic and autoplay fallback handlers simultaneously), while guaranteeing execution state stability across Hot Module Replacements.

### Version 1.232.0
- **Startup Audio Double Play Fix**: Fixed an issue where the welcome audio could play twice in modern React development environments caused by component unmount/remount in StrictMode. Leveraged a page-level global state variable to ensure welcome audio plays exactly once.
- **Electron Audio Playback Support**: Resolved a filesystem structure resolution issue where absolute-pathed media assets (e.g. leading with `/`) resolved to OS-level system roots under the `file://` protocol. Transformed both the Welcome Audio player and general media utilities to resolve paths relative to the application's local execution folder, enabling full, flawless audio support in standalone desktop Electron setups.

### Version 1.231.0
- **Multilingual Help Documentation Restoration**: Re-generated and synchronized the complete localized document suites (including index, user tutorials, specifications, and release notes) for French, Hindi, Japanese, Portuguese, and Turkish, completing 100% native documentation coverage across all 9 supported languages.

### Version 1.230.0
- **Reconstruction and Restoration of the Help Microsite**: Fully reconstructed and restored all localized pages for the Weave Help Microsite across all nine global languages (Arabic, Bengali, German, Spanish, French, Hindi, Japanese, Portuguese, and Turkish).

### Version 1.229.0
- **Help Microsite Language Synchronization**: Added native multi-language support to Weave's Help Microsite. The microsite now dynamically reads and adopts the editor's UI language.
- **Multilingual Help Documentation**: Translated the entire documentation suite (index, "How to Use" guides, JSON Schema specifications, and latest version logs) into all nine supported global languages (Arabic, Bengali, German, Spanish, French, Hindi, Japanese, Portuguese, and Turkish).
- **Early Client-Side Routing normalization**: Implemented early URL normalization inside the layout to route users to the appropriate language subfolders instantly based on URL query settings.

### Version 1.228.0
- **RTL Language Icon Mirroring**: Implemented auto-mirroring for the hierarchy progression Chevron icon inside the Act/Scene selector when operating in right-to-left (RTL) mode (Arabic). This handles correct structural reads for specialized layouts.

### Version 1.227.0
- **Comprehensive Global Translations Coverage**: Completed translations for all 9 target languages (Arabic, Bengali, German, Spanish, French, Hindi, Japanese, Portuguese, and Turkish). Every UI string and element in Weave Editor is now 100% localized, including the node sidebar properties panel and styling configurations.
- **Automated Translation Pipeline**: Successfully ran a refined single-request translation pipeline to reconcile missing/identical key gaps without hitting Sandbox free-tier rate limits.

### Version 1.226.0
- **Universal Welcome Screen Localization**: Resolved local verification gaps on the Welcome screen by ensuring the **Restore** trigger keys and application sub-headings are 100% translated across all ten supported global languages.
- **Automated Localization Validation Schema**: Created a unified reference schema at `src/locales/schema.json` and introduced an automated checking pipeline at `scripts/test-locales.js` embedded in the pre-build/test suite to guarantee strict synchronizaton of translations.

### Version 1.225.0
- **Language Extensibility Framework**: Repopulated the missing language profiles (French, German, Japanese, Portuguese, Bengali) and implemented a robust fallback system ensuring that native UI translations take precedence.
- **Arabic Translation Expansion**: Extended the Arabic localization dictionary to cover over a hundred interactive UI components, commands, application chromes, and contextual workflow hints, ensuring an immersive experience when RTL mechanics are active.

### Version 1.224.0
- **Resolved Placeholder Translation Anomalies**: Identified an issue where multiple framework-scaffolded localization profiles (French, German, Portuguese, Japanese, Bengali) contained untranslated English placeholder dictionaries, causing the UI to falsely appear non-responsive when selected. Pruned these incomplete linguistic profiles from the selector to ensure pure operational consistency. 
- **Expanded Arabic (ar) Profile**: Significantly expanded the Arabic string dictionary, replacing raw schema placeholders with native translations for the core Application Chrome menus and Editor interfaces.

### Version 1.223.0
- **Conditional RTL Support & Arabic Integration**: Removed the hardcoded document-level `dir="rtl"` property. Implemented dynamic document direction evaluation logic that appropriately flips the user interface layer strictly when RTL languages are selected (e.g., Arabic). 
- **Language Extensibility**: Integrated Arabic ('ar') as an officially selectable interface language from the platform's settings dropdown.
- **Node Geometry & Connection Matrix Flipping**: Enhanced edge rendering equations and absolute connection anchor overlays by applying programmatic matrix scaling (`scaleX(-1)`) to the canvas engine for RTL modes, ensuring structural Node connection lines and start/stop icon placements match the inline flow perfectly.

### Version 1.222.0
- **Comprehensive RTL Language Support**: Refactored the core layout engine to natively support Right-to-Left (RTL) structural mirroring. Converted all hardcoded directional styling (margins, padding, left/right positioning, object scaling, rounded corners, and absolute placement) to modern, CSS logical properties (`margin-inline-start`, `inset-inline-start`, `text-start`, `text-end`, etc.). Implemented LTR lock configurations for directional assets such as waveform media players to prevent unintended mirroring. Forced `dir="rtl"` in the document shell to evaluate global translation boundaries.

### Version 1.221.0
- **Comprehensive Global Translations Re-translated**: Re-translated all 6 new language files (French, German, Portuguese, Japanese, Hindi, and Bengali) from scratch to provide native accuracy, replacing default English placeholders from the initial framework scaffold.

### Version 1.220.0
- **i18n Refactoring**: Refactored the localization system to load language dictionaries independently from separate `.json` files inside a `src/locales/` directory, rather than bundling them all into a massive single `i18n.ts` file, significantly improving loading performance and modularity.

### Version 1.219.0
- **Comprehensive Global Translations Support**: Expanded localized interface support by adding 6 brand-new languages: Hindi (हिन्दी), French (Français), Bengali (বাংলা), Portuguese (Português), German (Deutsch), and Japanese (日本語). Fully translated the entire 400+ UI key dictionary using high-quality batch localization techniques, updated translation schemas, and added option items to the settings dropdown.

### Version 1.218.0
- **Light/Dark Mode Tooltip Translations**: Added dynamic translations for the floating light/dark mode toggler's tooltips ("Switch to Light Mode" -> "Cambiar a modo claro"/"Açık Moda Geç" and "Switch to Dark Mode" -> "Cambiar a modo oscuro"/"Karanlık Moda Geç") across the English, Spanish, and Turkish language bundles and translation scripts.

### Version 1.217.0
- **Responsive Play Button Width Adjustment**: Replaced the fixed `w-[76px]` style on the active Run/Stop button with dynamic horizontal padding `px-4` and a safe minimum width `min-w-[76px]`, allowing the play/stop labels to expand cleanly and accommodate localized language translation variations (such as longer Turkish or Spanish equivalents) without any display overflow or design breakage.

### Version 1.216.0
- **Fading Audio Options Translation**: Corrected and fully translated the audio start/end transition options ("Yavaşça Belirme" for Fading-In and "Yavaşça Silinme" for Fading-Out) inside the Turkish language bundle and corresponding manual translation scripts, completing standard multi-language support for loop fading options.

### Version 1.215.0
- **Hierarchy Dropdown Translation Integration**: Added dynamic translations for the persistent Act and Prelude labels in both the active view state display and the inner drop-down option lists. Act labels and Prelude headers now seamlessly translate dynamically to Spanish (Acto/Preludio) and Turkish (Perde/Prelüd) to provide a fully synchronized localized experience, eliminating hardcoded remnants.

### Version 1.214.0
- **Scene Settings Modal Localizations**: Fully translated the final remaining labels ("Label" -> "Etiqueta"/"Etiket", "Start" -> "Inicio"/"Başlangıç", and "End" -> "Fin"/"Bitiş") inside the Act & Scene Properties configuration modal across English, Spanish, and Turkish language bundles. Standardized and translated the modal headings so that they display correctly localized versions ("Act Settings", "Scene Settings") depending on the context and selected language.

### Version 1.213.0
- **High-Visibility Time Picker Icons (Dark Mode)**: Swapped low-contrast dark violet icons with glowing cyan/accent (`text-secondary`) Lucide icons for Calendars and Clocks. Standardized start/end interval time fields by embedding inline clock indicators, applying dynamic modern `colorScheme: dark` logic for native browser calendar popups, and styling native WebKit indicators with a custom high-contrast filter.

### Version 1.212.0
- **Top Menu Bar Background Color Match**: Adjusted the background color of the top header menu bar to perfectly match the background color of the column step headers in dark mode, creating a more unified and seamless dark mode workspace appearance.

### Version 1.211.0
- **Comprehensive Global UI Translation & Localization**: Completed internationalization coverage across all active editor view states and panels. Localized hardcoded text elements in the node editor tabs, the standard/custom local file selection inputs, and the "Run/Stop" play-state workflow buttons. Added translated validation warning messages for background loop length mismatches, and corrected Turkish-locale translation keys for "Ses" (Audio), "Düğüm ID" (Node ID), "Yok" (None), and "Temizle" (Clear) to ensure a complete, native experience.

### Version 1.210.0
- **Localized Weekday Abbreviations for Scheduling**: Added robust support for localized weekdays in the recurring scheduling rule sets, implementing full translation dictionary mappings in English, Spanish, and Turkish for weekday labels and abbreviations. This replaces the hardcoded English day names list rendering with dynamically translated terms matching the selected system language.

### Version 1.209.0
- **Comprehensive Project Issue Localizations**: Replaced all hardcoded text strings in the project issue reporting checks (covering missing loop indicators, audio format errors, barcode routing, iBeacon uuid validity, and empty description warnings) with fully localized dynamic translation keys pulling from `i18n` with parameter interpolation.
- **Localized Proximity Labels and Prefixes**: Replaced hardcoded node prefix labels (e.g., `'Node '` in search results) and proximity indicators (`'Immediate'`, `'Near'`, `'Far'`, `'Unknown'` in the iBeacon routing panels) with dynamic localization keys across English, Spanish, and Turkish dictionaries, completing the internationalization coverage.

### Version 1.208.0
- **Comprehensive Spanish and Turkish Localization Dictionary**: Fully populated all the extracted `ui.*` translation keys (over 340 entries) in both the Spanish (`es`) and Turkish (`tr`) dictionaries. This guarantees that when changing languages from the Welcome screen or App Settings, the entirety of the Weave Editor's UI seamlessly renders in the selected language instead of falling back to English.

### Version 1.207.0
- **Robust i18n Translation Sanitization**: Restructured translation hook calls to conform strictly to React's rendering lifecycle rules. Extracted a global/singleton `t` translation helper exported at the module level in `src/i18n.ts` to cleanly replace nested or conditional hook registrations within subroutines, loops, mappings, and list callbacks, resolving the runtime React hook violation error completely.

### Version 1.206.0
- **Universal Localizations**: Over 450 static textual strings across the Weave editor interface (including complex sub-components and modals) have been systematically extracted, keyed, and linked through the i18n localization engine, extending translation capabilities globally beyond just the Welcome screen.

### Version 1.205.0
- **Settings UI Layout**: Equalized the width of the Project Settings columns to provide a balanced and symmetric interface.

### Version 1.204.0
- **Character Configuration UI Polish**: Redesigned the Character setup block to place the Display Name and Character ID inputs side-by-side on the first row, optimizing the editor layout.
- **Visual Character Engine Additions**: Introduced robust support for character visual systems, including UI configuration elements for defining character IDs, display names, and source directories. 
- **VTT Character Simulation Overlay**: Refactored the core closed caption parsing algorithm to accurately extract embedded JSON metadata from `.vtt` cues, rendering appropriately positioned, mirrored, and scaled `CharacterCue` components on top of the Mobile Preview renderer, shifting dynamic textual captioning to the top hemisphere cleanly out of the display path.

### Version 1.202.0
- **Dark Mode Border and Color Standardization**: Refactored various high-contrast borders and dividers in dark mode to use a handsome charcoal grey border matching other parts of the workspace, replacing the previous white rules of the top header menu, change history, project issues display, popovers, and tables.
- **Variables Table Aesthetic Polish**: Replaced high-contrast white row lines inside the Variables modal with cohesive, semi-transparent charcoal borders. Changed the cell text styling for variable value entries from standard purple to a vibrant, polished cyan (`text-cyan-400`), matching light-mode cyan styling and removing the purple column line effect.
- **Advanced Typography Selection Controls**: Configured custom theme wrappers for the interactive font picking select components, rendering Google font options in dark mode with a cohesive slate-black backdrop and charcoal borders.

### Version 1.201.0
- **Modal Styling Standardization**: Refactored the core dialog boxes (`AppearanceModal`, `HierarchyModal`, `PropertiesModal`, and `VariablesModal`) to comply with a highly unified, distinctive design specification. Standardized container backgrounds, high-contrast borders, search inputs, backdrop overlays, action row footers, close controls, and responsive visual padding.
- **Target Routing Spacing Refinement**: Reduced the padding and height of the `TargetRoutingModal` header segment from `p-6` to `p-4` to establish a sleek visual profile.

### Version 1.200.0
- **Arrowhead Removal**: Removed the SVG arrowhead definitions and path-end references from connection edges to clarify visual noise, relying entirely on the modern dash offset animations to show layout direction flow.

### Version 1.199.0
- **Active Execution Button Transitions**: Prevented the preview language selection button from being hidden during workflow execution. It is now kept in a disabled, styled state that matches the Stop button's solid red hue, with its interactive dropdown behavior deactivated, while possessing synchronous, unified high-brightness hover states.

### Version 1.198.0
- **RUN Button Icon Color Fix**: Set the "RUN" button icon color to white to ensure contrast consistency with the button text over gradient backgrounds.

### Version 1.197.0
- **Wave Audio Player Re-rendering Fix**: Memoized the `WaveAudioPlayer` component with a custom comparison function as well as stabilized tooltip event listener dependencies. This avoids unneeded re-renders and re-instantiations of the custom audio element's shadow DOM when moving the cursor in the workspace, fully resolving the disappearing waveform issue.

### Version 1.194.0
- **State Selection History Race-Condition Fix**: Decoupled the selection history tracker's conditional trigger array from rapidly updating `selectionHistory` and `historyIndex` states by wrapping them in stable `useRef` reference containers. This eliminates render phase state mismatches and comprehensively resolves the `Maximum update depth exceeded` infinite callback cycle.

### Version 1.193.0
- **Selection History Render-Loop Fix**: Modified the selection-history tracking logic in the primary editor to extract conditional state changes and navigation indexes out of rendering updaters. This resolves a critical `Maximum update depth exceeded` infinite render-loop bug during node interactions.

### Version 1.192.0
- **Active Node Connection Visibility**: Increased the default opacity of edges originating from nodes awaiting button triggers or variable inputs to a high-contrast `0.7` level. This guarantees outstanding visibility against both light and dark canvas backgrounds before pathways are resolved.

### Version 1.191.0
- **Seamless Flow Animation**: Refined the CSS keyframes for the slowly animated dashed overlay on execution edges, aligning the `stroke-dashoffset` translation exactly to the length of the dash pattern to perfectly loop without visual reset artifacts.

### Version 1.190.0
- **Active Node Execution Border Styling**: Replaced the previous blue execution border styling on the active node during flow playback with the standardized purple primary brand theme (`border-primary`). This provides visual consistency matching the active connection paths.

### Version 1.189.0
- **Edge Dynamics Refinement**: Standardized workflow playback connection widths to a consistent, crisp 1.5px to prevent size changes on active pathways.
- **Background Integrity**: Ensured the lower layer (original) edge stays clean and solid instead of turning dashed during playback execution, preventing redundant stacked dashed lines.
- **Top Flow Overlay Contrast**: Significantly boosted the brightness and color saturation filters on the animated flowing dashed overlay to yield high-contrast, beautiful readability in both light and dark themes.

### Version 1.188.0
- **Animated Flow Overlays**: Added an identical, beautifully animated dashed overlay on top of every connection pathway. Implemented a very slow, forward-moving marquee dash animation to gracefully suggest live signal flow in the direction of the edge.
- **Enhanced Overlay Contrast**: Styled the animated flow layers with enhanced brightness filters and custom color saturations to preserve rich contrast against both dark and light workspace themes.

### Version 1.187.0
- **Visual Edge Directionality**: Implemented high-contrast, subtle directional arrowheads (chevrons) pointing into the left edge of each target card. Standardized styling context inheritance so chevrons naturally map to connection colours and transition states (matching highlights, execution tracks, and opacity levels).

### Version 1.186.0
- **Settings Modal & Localization**: Implemented a global application settings modal, accessed directly via a new "Settings" button on the primary Welcome Screen.
- **Application Localization**: Added a scalable language localization engine `i18n.ts` utilizing `localStorage` to persist user choices across sessions. The Welcome screen and Settings modal are fully localized, launching with support for English (Default), Spanish, and Turkish language mapping.

### Version 1.182.0
- **Design System Integration (Core Editor)**: Migrated the core editor application UI to seamlessly align with the latest Weave Design System properties out of `DESIGN.md`.
- **Typography Swap**: Introduced the Comfortaa, Source Sans 3, and Outfit typography scale across the editor suite. Kept JetBrains Mono strictly for technical code/data representations inside the flow builder and JSON visualizations.
- **Palette Unification**: Implemented the dark-oriented Weave color system. Updated background/panel base colors to deep navy and off-whites. Exchanged the deprecated generic cyan accents with targeted brand highlights of Violet (`#8039FA`), Weave Cyan (`#69C9C3`), and Ocean Blue (`#18A6D4`). Buttons were elevated to utilize the official Weave linear CTA gradient class (`button-primary`).

### Version 1.181.0
- **Help Microsite Redesign**: Overhauled the Help Microsite (`/help/*`) to align with the new Weave Design System. Introduced a refined typography scale (Comfortaa, Source Sans 3, Outfit) and a unified, immersive dark-first color palette.
- **Consultative Messaging Update**: Rewrote the "About Us" and "How to Use" pages to reflect Weave's core design thesis: "People + place + story + sound = shared adventure." Replaced generic SaaS terminology with professional experience design language, emphasizing real-world immersion over screen-time. 
- **Expanded How to Use Guide**: Restructured the experience workflow instructions sequentially for new creators. Added comprehensive contextual notes detailing the 'why', possibilities, and functional limitations for each primary UI element in the platform.

### Version 1.180.0
- **Resolved Duplicate Timezone Element Keys**: Fixed a React rendering bug where duplicate keys (e.g., `America/Los_Angeles`, `America/New_York`, etc.) inside the timezone selection dropdown caused duplicate key react warnings and potential rendering inconsistencies by generating unique element keys combining their identifier value and index.

### Version 1.179.0
- **Unified Header Spacing & Layout Consistency**: Resolved nested flex containers and empty element layout double gaps. Flattened the right header section elements into a single-level layout, ensuring perfectly consistent, symmetric 16px (`mx-4` equivalent) visual spacing on both sides of each primary divider relative to adjacent control icons under all configurations.

### Version 1.178.0
- **Restored Header Divider**: Restored the high-contrast vertical divider to the left of the Variables icon to separate the right control section cleanly from the selector, using exactly symmetric `mx-4` spacing that mirrors the search icon's divider to maintain balanced grid layouts.

### Version 1.177.0
- **Repositioned Visual Action Badges**: Repositioned the Help icon to group with the command shortcuts overlay trigger in the bottom-left of the workspace overview, and moved the light/dark mode switch icon to the bottom-right viewport overlay. This effectively removes the redundant vertical divider from the workspace top-header bar.
- **Visual Button Standardization**: Standardized the Help, command (⌘), and dark-mode action overlays to share matching circular border, background transit-colors, hover micro-interactions, active scaling, and shadow states.

### Version 1.176.0
- **"Next Scene" Routing Availability Filter**: Hides or disables the "Next Scene" option in the "Assign Node" configuration if there is no subsequent scene in the acts and scenes structure of both Individual and Group projects.
- **Improved Variable and Buttons Routing for Individual Projects**: Fixed a bug where targeting nodes of other scenes was restricted due to local workspace node filtering. Now, Individual Projects correctly support routing from Variables and Buttons select dropdowns to any starting node of other scenes across the entire project, matching standard Assign Node behavior.

### Version 1.175.0
- **Unified Node Selection Scaling**: Improved workflow decorators (Run buttons, End icons, outside-scene jump triggers) to transition and scale dynamically in perfect unison with selected node cards, eliminating disjointed layouts during selection transitions.

### Version 1.174.0
- **Node ID Uniqueness on Import**: Fixed an issue where creating new nodes after importing a project would result in duplicate IDs. The system now correctly evaluates all nested node IDs from the imported acts and scenes schema to properly resume the ID counter.

### Version 1.173.0
- **Resolved Key Collisions**: Fixed React console warnings about non-unique keys in list items, particularly within the hierarchy and scene reordering components, by ensuring keys are uniquely namespaced where needed.

### Version 1.172.0
- **Project Structure Integrity & Context Isolation**: Fixed an issue where the Project Type (Individual vs. Group setting mode) was leaking and persisting globally across different projects in the workspace. Explicitly integrated `projectType` into the exported JSON project specifications, the standard LocalStorage backups, the data migration pipeline, and sample project loader routines. This guarantees that starting or loading individual as well as group projects isolation remains perfectly encapsulated within each specific project definition.

### Version 1.169.0
- **Comprehensive Database Timezones in Dropdown**: Configured the dropdown to read from a newly modeled complete JSON database containing 108 timezone definitions with precise, up-to-date UTC hour/minute offset labels. This completely overrides the simplified timezone list and ensures full coverage of global zones.

### Version 1.168.0
- **Project Timezone Selection and Schema Integration**: Introduced project-scoped timezone configuration directly within the Project Settings panel. This timezone dropdown conditionally appears following the Event Schedule selection when 'Recurring' or 'Specified times' is selected, defaulting to 'New York, NY (EST/EDT)'. It is saved as part of the project-specific configuration without leaking between different projects.
- **Automated Schema Transition & Backup Snapshotting**: Promoted the project definition schema to version `26.05.28.04.15` and implemented a robust data migration pathway starting from preceding schemas. Constructed a matching sample project backup and a detailed documentation record of the updated timezone attributes on the help site.

### Version 1.167.0
- **Choice Button Loopback & Re-entry Freshness**: Fixed an issue where returning to a previously visited decision node via loopback routing would display choice buttons as pre-selected/pre-highlighted or auto-advance on the stale path assignment. The engine now dynamically purges cached decisions and paths for the target node upon execute entry, ensuring clean interaction presentation on repeats.

### Version 1.166.0
- **Tooltip Positioning Fix**: Updated the "Jump Outside Scene" routing tooltip to be right-aligned (`right-0`) and added a maximum width (`maxWidth: '200px'`) instead of a minimum width, preventing the tooltip from becoming obstructed or clipping across workspace boundaries.

### Version 1.165.0
- **Dynamic Workflow Start and Refined Indicator Layout Positioning**: Upgraded the Start Workflow indicator logic to dynamically resolve the absolute first node when the Prelude act is disabled/bypassed (evaluating elements of Act 1 instead). Adjusted the Start indicator positioning off-axis to `left-[-32px]` to completely avoid overlapping or obstructing node metadata, titles, or description text.

### Version 1.163.0
- **Start of Workflow Left-Hand Indicators**: Added a green Start indicator on the left side of the first node of the project (the node with columnIndex 0 in the first scene of the first act). The indicator features an ambient pulsing Play icon centered inside a green-accented background to clearly denote the entry point of the project workflow.

### Version 1.162.0
- **Visual Cross-Scene Routing Teleportation & Workflow End Indicators**: Added persistent 32x32 visual circles centered over the right edge connection anchor of all Node Cards. Inter-scene jump targets render a responsive Cyan arrow-teleport icon equipped with custom metadata hover-cards details (Act, Scene, Node) and click-to-teleport capabilities. Workflow Terminals (End types) show an ambient red Stop icon (filled Octagon) to mark workflow completion bounds clearly.

### Version 1.161.0
- **Comprehensive Clever Adventure Branding Translation**: Completely re-branded any lingering occurrences of "Weave Interactive" or "weave-interactive.com" to "Clever Adventure" and "CleverAdventure.com" respectively across global workspace document templates, active project databases, sample presets, and historical schema definitions.

### Version 1.160.0
- **Flexible End Routing Node Configuration**: Enabled full visual support for setting the "End" routing type on any node when working on "Individual" experience projects. Group experience projects retain their traditional logic, where only the final node in the last step of the last act can be designated as an "End" type.

### Version 1.159.0
- **Precise Draggable Collision/Shifting System**: Optimized node shift logic to only move vertical nodes when actively dragging a card on top of an existing node in the workspace. Prevents unnecessary movements when hovering over empty space or triggering right-click actions on vacant column dropzones.

### Version 1.158.0
- **Capitalized Project Settings Heading Labels**: Styled the active project type labels ("GROUP" and "INDIVIDUAL") inside the Project Settings panel header as uppercase to align perfectly with the panel heading's display-text treatment.

### Version 1.157.0
- **Resolved NPM CI Build Error & Lockfile De-sync**: Completely wiped isolated overrides and cleanly regenerated `package-lock.json` from scratch. The system now retrieves the upstream `node-domexception` artifact securely over standard remote origins, eliminating relative internal path resolution bugs blocking `npm ci` executions across CI deployments.

### Version 1.156.0
- **Attempted Lockfile Sync**: Synchronized devDependencies.

### Version 1.155.0
- **Resolved Remote Build Lockfile Conflict**: Downgraded the local override mock package `node-domexception` configuration (in `dummy-domexception`) from `1.0.1` to `1.0.0` ensuring absolute internal consistency with transitive requirements resolving within `package-lock.json`, to unblock remote build pipelines (`npm ci`).

### Version 1.154.0
- **Hardened Local Overrides for Off-Platform Clean Builds**: Configured the relative overridden package `node-domexception` (`file:./dummy-domexception`) as a proper local `devDependency` in `package.json`. This registers it under root-level packages in `package-lock.json`, correcting the lockfile structure to resolve build server failures with `npm ci` on Cloudflare and outside environments.

### Version 1.153.0
- **Resolved Sync Build Failures (Missing node-domexception)**: Synchronized local override dependencies and reinstalled the dependency tree to update `package-lock.json` with the local custom `node-domexception` configuration, restoring seamless automated and clean builds (`npm ci`) on deployment pipelines and remote containers.

### Version 1.152.0
- **Resolved Re-render Infinite Loop (Maximum Update Depth Exceeded)**: Implemented a robust state completion tracking reference (`completionTriggeredRef`) inside the simulator container `MobilePreview`. This ensures auto-choice routing and transition side-effects (such as those for `Buttons`, `Photo`, `Barcode`, `Geofence`, and `iBeacon` routing types) fire exactly once when a node's duration countdown expires, preventing duplicate timeouts from queuing up during high-frequency (60Hz) frame ticks. Additionally, refactored inline props on the preview component into stable React `useCallback` handles in the parent `App` component.

### Version 1.151.0
- **Resolved Erroneous Button Pre-selection in Mobile Preview**: Fixed a selective-binding comparison issue where button routing paths could erroneously show as pre-selected because both unassigned button endpoints (`btn.nextNodeId`) and unresolved execution paths initialized to `undefined` (evaluating `undefined === undefined`). Added explicit check for resolved paths definition to ensure no option is highlighted by default before user interaction.

### Version 1.150.0
- **Distinguished Path Geometries for Adjacent and S-Curved Steps**: Refined visual pathways to apply straight paths (`M ... L ...`) exclusively when drawing consecutive forward tasks placed on the exact same row level. For adjacent columns on differing row heights, a smooth cubic S-curve is drawn instead to prevent sudden sharp diagonal cuts, while backwards moves and loop-backs correctly retain elevated vertical arching contours.

### Version 1.149.0
- **Precise Curve Target Separation for Multi-Level Steps**: Restructured connection paths such that straight line components (`M ... L ...`) are drawn for direct forward steps (column to immediate adjacent column), while leaving dynamic, arching Bezier slopes restricted strictly to multi-step skips or backward loopback routes. This preserves crisp, linear forward pathways while maintaining readable, overlapping loops.

### Version 1.148.0
- **Dynamic Vertical Control Points for Nestable Curved Connections**: Enhanced the cubic Bezier calculations of workspace edge paths to adjust vertical control point coordinates (`cp1y`, `cp2y`) dynamically based on column span, horizontal direction, and vertical rows. This pushes longer-span edges and loopbacks into wider, elevated arches that climb gracefully over intermediate nodes, ensuring overlapping paths are clearly separated and visible.

### Version 1.147.0
- **High-Tension Bezier Slopes for Directed Edges**: Adjusted the cubic Bezier curves across all project views to double the horizontal control points' offset factor at start and end nodes. This creates wider tangent slopes before changing direction, providing a more elegant and readable visual flow for multi-direction network connections.

### Version 1.146.0
- **Support for Right-to-Left Directed Loopback Edges**: Added full rendering support on Individual projects for backwards-directed connection lines (right to left) or same-column connections. Instead of overlapping the target details, backward lines are now rendered using a custom curved Spline with appropriate outer control points to shape loopback routing with elegant clarity.

### Version 1.145.0
- **Descriptive Routing Node Dropdowns with Truncated Titles**: Enhanced all route target selection dropdown lists across the event workspace (including barcode routing, branch buttons, and variable assignments) to dynamically pair the node number with its human-readable title (e.g., `3 - Node name here...`). Long node names are now safely truncated to preserve UI alignment and responsive layout integrity.

### Version 1.144.0
- **Precise Sequential ID Generation for Duplicate and Copied Nodes**: Fixed a bug where duplicating or copying a node incorrectly incremented the next node's ID state by 2 instead of 1. By isolating the ID generator and mutating reactions outer-scope of the React state queue, sequential ID intervals are maintained reliably with zero side effects.

### Version 1.143.0
- **Standard Identifier Consistency for Duplicate Nodes**: Resolved a replication bug where duplicate and pasted event nodes received non-standard string codes prepended with an extraneous `"S"` token (e.g. `S12`, `S13`). Duplicated nodes now strictly maintain sequential, unique, numeric identifier codes matching the core sequencer runtime IDs, eliminating identical code collisions and preventing broken step sequence automation.

### Version 1.142.0
- **Scene-Isolated Node Shifting and Placement**: Fixed a key workspace layout issue where adding or moving nodes in one scene could inadvertently shift node coordinate allocations in secondary parallel scenes. Node slot calculations and grid occupancy collisions are now strictly bound and isolated to the active scene ID scope.

### Version 1.141.0
- **Zero-Second Default Runtime for New Nodes**: Corrected the default duration parameters for newly instantiated event nodes. Rather than initializing with a placeholder 15-second simulation length, new nodes with no assigned audio track correctly default to 0 seconds, updating the timeline meter and estimates with precise realism.

### Version 1.140.0
- **Individual Experience Class Launch**: Introduced the much-anticipated **Individual Experience** project type, transforming the application into a versatile dual-mode authoring workspace. Users can now fully configure and launch individual-paced interactive stories, entirely unlocking the previously disabled onboarding launcher wizard option on the welcome home screen.
- **Flexible Cross-Scene Routing Engine**: Broadened the canvas topological rules for Individual projects. Unlike structured Group experiences—which enforce rigid step-by-step linear progression—Individual project nodes can transition flexibly to any node in the active scene, or branch outward back to the very start of any other scene.
- **Non-Linear Estimation Metrics**: Adapted duration calculations on the interactive timeline clock and metrics panel. Since self-guided readers can dynamically loop, backtrack, and repeat narrative pathways, fixed time boundaries are replaced with clean **Estimated Length** indicators for scenes, acts, and the overall project.
- **Dynamic Project Interface Tailoring**: Re-engineered modal and properties sheets to be context-aware. Individual projects hide the non-applicable Event Schedule section (focusing exclusively on User Initiated experiences) and gain a specialized "Wait for User Input" switch directly beneath Button routing selectors to indefinitely pause automatic playback sequences at block boundaries.

### Version 1.139.0
- **Aesthetic Project Settings Modal Header**: Enhanced the Project Settings modal heading with adaptive metadata rendering. The header title now includes the precise project type label—e.g., `(Individual)` or `(Group)`—wrapped in elegant case-preserving text. Additionally, prefixed the header with the corresponding premium workspace/individual profile vector icons (`User` or `Users`) using soft teal and cyan color palettes styled directly to match the welcome onboarding launcher screens.

### Version 1.138.0
- **Wait for User Input Flag**: Refactored the Button routing subsystem to support pausing the active playback engine explicitly. Authors can now tick a new "Wait for User Input" switch on any buttons node block; when active, the mobile preview and the internal logic sequencer will indefinitely halt automatic node progression at the end of the current audio media until a human choice is physically confirmed.

### Version 1.137.0
- **Satisfying Camera Shutter Flash & Premium Viewfinder Layout**: Re-engineered the Photo node gameplay mockup inside the mobile preview with an immersive camera viewfinder overlay, featuring alignment gridlines, retro "● REC" indicators, active camera device specs, and custom HUD information. Implemented a solid, full-screen white shutter camera flash transition that triggers precisely 80ms before node completion and fades out gracefully over subsequent screen loads for a realistic snapshot effect.

### Version 1.136.0
- **Photo Capture & Camera Routing Engine**: Introduced a comprehensive new Photo routing capability that enables end-users to snap in-app images tied securely to narrative nodes. This feature incorporates an expansive Target Routing Setup suite—supporting granular capture prioritization (Speed/Balanced/Quality), flexible JPEG compression sliders, and dual camera configurations—while streamlining down-funnel integrations via dynamic "Recently Captured" display media mappings.

### Version 1.135.0
- **Harmonized Unknown Barcode Fallback Field Label Styling**: Integrated custom visual typography parameters to render the Barcode route's "Unknown (Fallback)" field label matching the muted gray and ambient styling used by the iBeacon "Unknown" proximity selectors. This replaces the red-hued error decoration to stabilize consistent field prompt layout properties.

### Version 1.134.0
- **Elevated Asset and Sensor Validation Thresholds**: Promoted automated issue flags for Geofences with empty JSON layouts, custom Barcode payloads, empty iBeacon names or channels, and malformed 128-bit iBeacon UUID formats to the **Error**-level severity category. This ensures robust project file integrity checks.

### Version 1.133.0
- **Target Routing Validation Suite**: Introduced automated issue checks for camera target assets, barcode payload integrity, and local/region beacons. Added validation alerts to flag any added Geofence, iBeacon, or Barcode config missing essential fields like name or payloads. Included standard 128-bit UUID format verification to check the structural integrity of the project's iBeacon configuration.

### Version 1.132.0
- **Disabled Prelude Specific Validation Isolation**: Enhanced the project validation engine to filter out layout, media, background loop, step 1 presence, and routing error/warning markers associated with the Prelude act if the Prelude is currently disabled (when `projectScheduleType` is configured as 'User initiated'). This ensures clutter-free Project Issues alerts for direct real-time adventure designs.

### Version 1.131.0
- **Interactive Experience Mode Selection Wizard**: Introduced a beautiful choice modal when selecting "New" to start a new project from scratch, prompting designers to choose between a cohesive "Group Experience" (synchronizing collaborative participants over fixed timelines) and an "Individual Experience" (tailoring customized loops at self-guided paces). Added responsive vector iconography pairings, dedicated mode-specific descriptions, and styled the unreleased Individual Experience section as safely disabled ("Coming Soon") to prevent interface drift.

### Version 1.130.0
- **Resolved Package Dependency Warnings**: Resolved npm's deprecated warning for the transitive dependency `node-domexception` by creating a clean, local dummy package override using standard platform native DOMException capabilities. This guarantees warning-free package installation cycles and improves compilation environments.

### Version 1.129.0
- **Synchronized Schema Sample Data with Barcode routing**: Fully rebuilt and compiled the static sample-data exports (`public/sample-data.json` and the schema snapshot `/public/schemas/26.05.24.18.01.sample-data.json`) to perfectly mirror the in-app `INITIAL_NODES` definitions. This ensures the help microsite's schema documentation showcases authentic, schema-compliant Barcode target routing configurations (featuring Node 14 "The Forest Edge" wired up to the "Dragon Statue Plaque" QR Code barcode).

### Version 1.128.0
- **Showcased Barcode Target Routing**: Fully integrated and wired up the Barcode target routing feature within the default workspace, resolving sample narrative drift. Initialized a default "Dragon Statue Plaque" QR code inside the loaded sample project's target registry and configured Node 14 ("The Forest Edge") to use Barcode routing as part of the initial active preset, highlighting the interactive camera routing in the live dashboard natively.

### Version 1.127.0
- **Interactive Tab Redirection & State Protection**: Implemented a protective state mechanism that automatically disables the "Display Media" tab for any narrative node configured with Barcode routing. Created automated tab redirection that immediately takes the user to alternative active tabs ("Audio" and "Routing") if a node is switched to Barcode routing while currently viewing the display settings, preventing out-of-bounds UI focus bugs.

### Version 1.126.0
- **Target Routing UI Terminology & Action Alignment**: Standardized Target Routing Setup headers to refer objectively to "Location Targets" and "Camera Targets" for clarity. Renamed the "REGISTER" action to "ADD" so all asset collection controls ("Add Geofence", "Add iBeacon", "Add Barcode") are mathematically and visually aligned. Harmonized layout controls to use uniform theme accent colors.

### Version 1.125.0
- **Keyboard Shortcuts Improvements**: Documented and added the **Esc** keyboard shortcut to the floating keyboard shortcut overlay panel, letting users know they can press **Esc** to safely dismiss open modals and deselect current active items.

### Version 1.124.0
- **Localization Audio Length Validation**: Introduced a strict validation rule to Project Issues that reports an error if any specialized language audio file on a node is configured with a different length than the default/first language audio file.

### Version 1.123.0
- **Consistent Schema Alignment & Upgrade Path**: Standardized the system schema utilities by registering the newest schema version `26.05.24.18.01` with complete detection support and sequential migration logic (upgrading `26.05.23.07.54` structures with global `projectBarcodes` integration and barcode nodes safety measures).
- **Synchronized Sample Project Previews**: Updated the microsite schema page to use the full, detailed hero's journey dataset (`782-line` specification) for v26.05.24.18.01 sample-data references instead of partial template data.

### Version 1.122.0
- **Barcode Target Routing Configurator**: Substituted the "QR placeholder" in the Target Routing modal with fully functional barcode configurations. Creators can now register standard Code 128, Data Matrix, and QR codes into the project state, assigning human-readable designations and intrinsic values to each. Added the 'Barcode' evaluation type to the visual node properties routing dropdown mapping, allowing nodes to fork pathways, dispatch variable overrides, or simulate mobile scans based on distinct barcode entries directly within the live node editor logic loop.

### Version 1.121.0
- **Refined Shortcuts Badge Aesthetic**: Polished the floating shortcuts trigger by removing the default circular background, borders, and shadows, transitioning it to a floating ⌘ icon that responds dynamically with elegant transitions upon hover.

### Version 1.120.0
- **Ambient Hover Copy & Cut Shortcuts**: Enabled cursor-targeted keyboard shortcuts for copying (<kbd>Cmd/Ctrl</kbd> + <kbd>C</kbd>) and cutting (<kbd>Cmd/Ctrl</kbd> + <kbd>X</kbd>) narrative nodes simply by placing the mouse hover focus over them, bypassing the requirement of selecting or activating the target card first. This interaction activates strictly when there is no active/selected node.

### Version 1.118.0
- **Escape Key Modal Dismissal & Shortcuts**: Added support for dismissing all major editing panels and modals (Project Settings, Appearance, World Hierarchy, Properties, Variables, Target Routing Setup, and search overlays) via the standard <kbd>Esc</kbd> key. Standardized visual indicators by adding "Close (Esc)" tooltips to all close and exit buttons. Updated the microsite's documentation commands table with the new modal shortcut.

### Version 1.117.0
- **Settings Modal Typography Normalization**: Standardized input fields inside the Project Settings dialog by restoring normal font weights to the multi-line description and project author textareas.

### Version 1.116.0
- **Comprehensive Keyboard Shortcuts Guide**: Added a complete keyboard shortcuts reference list and lookup guide to the microsite's "How To Use" page, structuring it into beautiful tables detailing settings screen toggles and structural editing commands.

### Version 1.115.0
- **OS Theme Reactive Synchronization**: Integrated advanced dark/light mode synchronization that dynamically tracks system-level preferences and transitions. While standard manual toggle overrides are fully supported, the system automatically transitions the app theme when the host OS switches themes, ensuring a natural visual adaptation while preserving temporary user choices.

### Version 1.114.0
- **Scene Step 1 Empty Validation Check**: Added an issue checker to Project Issues that reports an error if there is no node in Step 1 (`columnIndex === 0`) of a scene. Clicking on this issue directs the user to the blank scene workspace and highlights the missing layout column/lane with an active Red Glow and pulse animation to draw focus.

### Version 1.113.0
- **Unified Issue Navigation & Targeting**: Synchronized clicking interactions on all items inside the Project Issues popover to correctly select the node, focus and scroll to it in the inspector sidebar, open the corresponding configuration tab (such as the "Audio" tab for failed audio loading issues), and trigger a localized highlight flash so users can immediately pinpoint and rectify any valid warning or load failure.

### Version 1.112.0
- **Audio Error Project Issue Tracking**: Added automatic detection for audio preview files that cannot be successfully found or loaded (triggering a "Failed to load: [filename]" state in the visual waveform layout). Detected failures are now populated inside the dynamic Project Issues collector, making it easy to identify broken audio links, jump directly to the invalid node, and correct the preview source.

### Version 1.111.0
- **Dynamic Workspace Padding**: Integrated dynamic workspace canvas expansion that computes the maximum node slot currently utilized in the current scene to dynamically add generous scrolling padding and extra dropzone slots under the bottom-most node. This ensures users can always comfortably scroll past the existing node stack and right-click to add, duplicate, or paste nodes.

### Version 1.110.0
- **Refined Selection Dynamics**: Decoupled predictive dropzone behaviors from the static structure mapping—ensuring active nodes no longer forcibly shift to make way for ambient workspace cursors. This stabilizes direct-selection mapping and unblocks cursor occlusion for swift right-click precision.
- **Ambient Highlight Diminishment**: Hardened the visual contrast of active vs. inactive drag operations by dimming hover dropzones by 50% during ambient movement, ensuring structural context without overwhelming foreground task interactions.

### Version 1.109.0
- **Keyboard Shortcuts**: Implemented robust desktop-first command shortcuts mapping Copy (Cmd/Ctrl+C), Cut (Cmd/Ctrl+X), and Paste (Cmd/Ctrl+V) directly to nodes. 
- **Predictive Dropzone Highlighting**: Added contextual hover highlighting inside the workspace to preview where a node will land prior to dragging/pasting. Designed with intelligent opacity handling (faded dropzones during ambient hover; focused highlight when actively dragging or targeting context menus).
- **Shortcut Context Actions**: Reflected standard semantic shortcut annotations within context menus for clear navigability.

### Version 1.108.0
- **Simplified Prelude Styling Labels**: Removed trailing numeric identifiers from Prelude titles and hierarchy lists. Standardised the word to display cleanly as **PRELUDE** or **Prelude** instead of "PRELUDE 0".

### Version 1.107.0
- **Prelude Scene and Settings Management**: Enhanced the Prelude Act to support multiple Scenes just like standard Acts. Users can now add, drag-and-drop, rename, and delete scenes within the Prelude Act.
- **Accurate World Hierarchy Numbering**: Integrated dedicated labels in the World Hierarchy and main panels to number the Prelude Act as **Act 0** and subsequent standard acts starting at **Act 1** to prevent labeling conflicts.
- **Visual Identity Separation**: Display "PRELUDE" identifiers instead of "ACT" for the Prelude Act throughout target components, properties settings, and selection lists.

### Version 1.106.0
- **Prelude Logic Injection**: Appended an immutable Prelude act at the beginning of newly generated Worlds.
- **Conditional Schedule Execution Flow**: Configured the rendering pipeline so that the Prelude loop acts and assets are seamlessly obscured from the graphical user interface—and bypassed during the preview engine execution—if the Project Schedule Type is set to "User initiated".
- **Infinite Holding Logic Option**: Introduced the `Wait for Scheduled Run` declarative routing logic type. This explicitly defines a holding pattern for the user simulation client to trap execution inside the Prelude sandbox loop until the system dynamically bridges into the commencement parameters of Act 1 once schedule prerequisites compute as strictly valid.

### Version 1.105.0
- **Welcome Screen Spatial Audio Idents**: Added high-quality audio identification to Welcome Screen loading states. Opening the application directly to the Welcome Screen with no current project in memory plays `public/weaving-steps-ident.mp3` with robust interactive fallback event binding for standard autoplay policies. Returning to the Welcome Screen from an active editor session plays the shorter `public/weaving-steps-ident-short.mp3` sound.
- **Hyperspatial Transit Transitions**: Doubled motion duration values for opening and scaling animations of the Welcome Screen overlay background and primary card panel to provide an incredibly smooth, elegant, and cinematic loading experience.

### Version 1.104.0
- **Node Cut Operation**: Added "Cut" to the node context menu. Clicking Cut copies the selected node(s) to the local clipboard and removes them from their current scene/location.
- **Keyboard Node Deletion**: Enabled deleting selected nodes using the "Delete" key on the keyboard.
- **Global Tooltip Shortcuts**: Added new global hotkeys `Ctrl+E` to trigger Export, and `Ctrl+R` to trigger playback Run/Stop. Keyboard shortcut helpers are appended in parentheses to both buttons' tooltips.

### Version 1.103.0
- **Interactive Header Timeline Clock**: Integrated a clock icon in the gutter to the left of the "Step 1" column header. Mousing over the clock triggers a premium hover card summarizing the total duration of the active scene, the current act, and the entire project in hours, minutes, and seconds.
- **Dynamic Scheduled Runs Timeline Overlays**: When a project is using Specified Times and a scheduled run is selected in the global header, the hover card automatically calculates and displays precise starting and ending wall-clock times of each tier (current scene, active act, and entire project) relative to the baseline run time.

### Version 1.102.0
- **Top Menu Bar Icon Hover Styling**: Removed the `hover:bg-white/5` and `hover:bg-gray-100` background circle highlights from the main header action icons (Change History, Issues, Search, Scheduled Runs, Dark Mode, Help, and control pane modals). The buttons now transition their monochromatic colors on hover without showing a circular background plate.

### Version 1.101.0
- **Stroke-Cap Node Edge Alignment**: Implemented dynamic half-stroke-width trimming (`widthVal / 2`) and explicit flat capping (`strokeLinecap="butt"`) on the SVG connector lines. This mathematical offset guarantees that connection lines end exactly at the visual border of the parent cards with zero subpixel penetration, entirely eliminating visual line bleed when cards drop to 50% opacity.

### Version 1.100.0
- **Node Connection Alignment Fix**: Restructured the visual coordinate calculation engine (`getCoords`) on the SVG editor canvas to precisely incorporate the 1px left border layout of subsequent columns. This fixes structural node edge clipping where connectors incorrectly began behind or inside the card rendering boundaries when opacities fell in playback.

### Version 1.99.0
- **Full-Width Tabbed Panels**: Trimmed down default nested paddings, border lines, and margin scales on internal Audio, Display, and Routing tabs within the primary Node Editor side panel. This expands all section content containers back to the clean, native full-width styling of the sidebar to maximize functional interface spacing.

### Version 1.98.0
- **Node Audio Player Dimensions**: Restored the original, optimal horizontal display width of the node audio waveform preview bars back to 240px to ensure a perfect fit within the sidebar node panels, avoiding any interface clipping or container layout overflow.

### Version 1.97.0
- **Engine Route Stabilization**: Repaired a silent critical failure in the playback execution engine that caused nodes missing explicit audio block lengths to be instantly skipped in zero milliseconds (causing unintended aggressive jump-cuts in the Sample Project, particularly bypassing scene mid-points like Node 411). Over two dozen structural payload geometries were securely patched with runtime audio length fallbacks.
- **Geofence Issue Modals**: Fortified project routing warnings to properly redirect click-handlers for Geofence anomalies to launch directly into the Target Routing panel, rather than mistakenly bouncing to standard Project Settings. Added exact glowing borders for target routes.

### Version 1.96.0
- **Robust Custom Wave Audio Interceptor Pattern**: Applied defensive monkey-patch layers to intercept the processing lifecycle of the custom element wrapper (`wave-audio-path-player`).
- **Defensive Preflight Resource Verification**: Implemented strict preflight metadata inspections to block corrupt content types or custom HTML error pages (such as standard 404 pages) from entering the system's decoder pipeline.
- **Graceful Error Trapping**: Fully encapsulated underlying AudioContext decoding inside localized try-catch blocks, fully resolving uncaught decoding exceptions and type-reading issues on non-existent or empty channel data.

### Version 1.95.0
- **Universal Issue Modal Highlighting**: Extended context-aware glowing focus highlights to structural configuration modals, including **Project Settings**, **Act Settings**, and **Scene Settings**.
- **Interactive Warning Redirection**: Clicking a settings issue instantly opens the correct settings panel or modal and applies persistent glow containers around the exact problematic fields (such as missing access codes, empty authors, or missing media).

### Version 1.94.0
- **Context-Aware Issue Redirection**: Clicking a node issue under the main Project Issues catalog now automatically routes the user directly to the relevant tab (**Audio**, **Display**, or **Routing**), ensuring immediate access to the problematic field.
- **Dynamic Field Component Highlights**: Transition-animated yellow glowing highlights and rings temporarily focus the specific UI field on redirection, minimizing visual noise and speeding up issue resolution.
- **Auto-Expanding Descriptions**: Selecting an issue regarding missing node descriptions automatically slides open the collapsable description editor panel for high-speed editing.

### Version 1.93.0
- **Empty Blank Node Descriptions**: Newly added or step-inserted nodes are now initialized with clean empty descriptions instead of predefined placeholder text templates.
- **Visual Validation Indicators**: The description quotation icon on the node metadata sheet dynamically turns a highly visible warnings-yellow when empty.
- **Integrated Node Warning Rules**: Missing or empty node descriptions automatically raise actionable warnings within the central Project Issues catalog.

### Version 1.92.0
- **Localized Audio Previews**: Integrated dedicated, real-time waveform audio previewers directly beneath the selected audio file field for each individual language.
- **Single and Multi-language Support**: Standardized the inline inline preview layouts, displaying language-matched previews under custom selection cards without cluttering the bottom section.

### Version 1.91.0
- **Unified Header Icon Hover Style**: Standardized hover indicators across all 10 buttons in the top menu bar to show a consistent circular background scale (`rounded-full p-2`).
- **Dynamic Adaptive Hover Colorway**: Aligned icon hover colors to adapt strictly to active editor modes, shifting to high-contrast white in dark themes and pitch-black in light themes.
- **Appearance Rebranding**: Fully renamed the Style Settings panel and icon tooltip/header name to "Appearance" to match standard editor branding.
- **Header Keyboard Navigation Shortcuts**: Standardized productivity-focused keystroke intercept hooks mapping Ctrl+h (Change History), Ctrl+i (Project Issues), Ctrl+v (Variables), Ctrl+t (Target Routing Setup), Ctrl+a (Appearance Modal), and Ctrl+p (Project Settings) while intelligently filtering execution on active typing elements.
- **Shortcut Tooltip Indicators**: Injected shortcut descriptions directly into mouseover title tooltips on the top menu bar for effortless onboarding.

### Version 1.90.0
- **Node ID Synchronization Fix**: Resolved a critical bug causing duplicated node IDs (`#1000`) and unexpected jumps in enumeration after auto-restoring an active session or refreshing the editor.
- **Counter Lifecycle Stability**: Re-architected the `nodeIdCounter` initialization sequence via early application context evaluation on mount. Prevents local component `useRef` defaulting from incorrectly overriding valid, auto-saved local storage states.
- **Corrected Fallback Limits**: Normalized empty workspace node increment fallbacks to strictly execute against numerical bounds `Math.max(x, 1)`, eliminating arbitrary numbering jumps upon initialization.

### Version 1.89.0
- **Top Menu Bar Divider Spacing Alignment**: Adjusted the horizontal spacing before and after the top header menu bar's vertical dividers to be symmetrical and consistent (16px / `mx-4`).
- **Added Spacer Layout Structure**: Introduced proper horizontal margin separation for the divider after the search icon, eliminating the cramped flush layout and centering the flexible central Act/Scene selector perfectly within its bounds.

### Version 1.88.0
- **Top Menu Bar Re-Architecture**: Replaced the previous generic flex headers with structured layout compartments to separate left indicators, mid navigation, and right settings panel widgets.
- **Relocated Scheduled Runs**: Moved the Scheduled Runs toggle selector to the left of the Light/Dark mode switcher.
- **Centered Act/Scene Selector**: Bounded the Act/Scene Selector cleanly in a dedicated, flexible middle container so it is perfectly centered between the search icon vertical divider and the Scheduled Runs section divider.

### Version 1.87.0
- **Split Runway Ergonomics**: Reduced the primary playback 'Run' button width by 20px to optimize horizontal container distribution.
- **Language Dropdown Color Accent**: Redesigned the adjacent split-dropdown button with a customized medium-dark cyan tint (`#00A3B0`) that naturally bridges and integrates visually with the vibrant primary 'Run' segment.
- **Dropdown Chevron Realignment**: Adjusted the chevron icon placement exactly 4px leftward to avoid border collision on low resolution screens.

### Version 1.86.0
- **Active Node Animations**: Added a pulse animation to nodes that are currently executing during playback to establish clear directionality and focus.
- **Dynamic Routing Edges**: Active execution paths now animate with a moving dashed stroke ("march" effect), clearly visualizing the forward progression through the node map. Completed nodes and traversed edges correctly dim out (50% opacity) once the step is finished.
- **Forward-Only Error Validation**: Extended node validation (error/warning styling) strictly to the node's outgoing/subsequent connecting edges, keeping historic/completed paths clearly styled by their respective origin points.

### Version 1.85.0
- **External Preview Simulation Controls**: Repositioned Geofence (GPS) and iBeacon proximity simulated action triggers seamlessly beneath the main mobile device preview frame, accurately decoupling them from the simulated experience visualization layer.
- **Randomized Routing Path Execution**: Adjusted logic across physical location-based endpoints. Instead of defaulting to rigid priority queues upon timeout delays, unmatched routing nodes effectively shuffle uniformly and fire randomized automated selections matching standard routing protocols.

### Version 1.84.0
- **Universal Modal Closing & Motion Harmony**: Extended smooth entrance and exit transition animations to Variables, Target Routing Setup, Style Settings, and Project Settings dialogs.
- **Backdrop Motion Integration**: Refactored major setup modals to utilize Framer Motion overlays on backdrop layers for fluid eye-safe fade-out dismiss transitions.

### Version 1.83.0
- **Node Loading Entrances**: Added smooth, eye-safe fade-in and scaling entrance animations to canvas nodes as they are loaded progressively left-to-right on scene/act changes.
- **Controlled Transition Duration**: Adjusted workspace keyframing and column-by-column node loading intervals slow down by 25%, establishing a gorgeous, readable compile transition pace.
- **Search and History Modal In/Out**: Configured consistent motion transitions for both global floating Search and change History dialogs. Added full outer backdrop close triggers on history lists so users can tap outside to dismiss with ease.

### Version 1.82.0
- **Fast Workspace Transitions**: Implemented smooth visual transitions when changing scenes or acts. The main workspace elements smoothly fade and progressively compile left to right, loading subsequently connected lines dynamically as nodes emerge.
- **Act/Scene Flipping Animations**: Integrated an interactive vertical flip transition for the breadcrumbs tracker in the top menu bar. Clicking or navigating between worlds pushes names up or down depending on the direction of traversal.
- **Consistent Modal Exit Grace**: Configured exit hooks for all system dialogs and panels, ensuring both floating and inline configuration screens gracefully transition out when closed.

### Version 1.81.0
- **Restored Workspace Drag-to-Pan**: Fixed workspace canvas navigation standard by defaulting standard left-click drag events to panning. Users can now move swiftly across extensive storyboard layouts with pure mouse-drag gestures.
- **Dedicated Marquee Selection Modifier**: Assigned the multi-node drag-selection (selection box) feature to a dedicated `Shift + Click + Drag` shortcut, matching standard canvas and graph editor interaction expectations.
- **Intelligent Background Deselection**: Configured standard canvas background clicks without drag movements to dismiss active selection states seamlessly, ensuring a highly reactive, intuitive storyboard authoring environment.

### Version 1.80.0
- **Interactive Proximity Simulator**: Empowered the mobile preview panel to render gorgeous custom interaction states for both **Geofence** and **iBeacon** node types. Users can now easily tick and simulate proximity enter/exit coordinates or signal strength tiers directly within the play loop.
- **Visual Edge Mapping**: Integrated graph curve builders to automatically trace and render connectivity links from Geofence and iBeacon nodes to their respective target destinations within the storyboard grid workspace.
- **Routing Status Validation**: Synchronized the node validation controller to accurately evaluate Geofence and iBeacon setups. This correctly clears error markers on physical boundary and proximity beacons once valid pathways are connected.

### Version 1.79.0
- **Target Routing Showcase**: Restructured the built-in "Sample Project" in the editor and `/public/sample-data.json` to natively populate and configure Geofence and iBeacon collections.
- **Narrative Telemetry Examples**: Introduced new interactive nodes (`Boundary Sensor`, `Within the Village Gates`, `Outside Village Wall`, `The Market Square Beacon`, `At the Market Pedestal`, etc.) into *The Ordinary World* scene, illustrating real-world proximity-based storytelling flow examples.
- **Immutable Schema Synchronization**: Provisioned a complete `/public/schemas/26.05.22.04.10.sample-data.json` example to perfectly synchronize the final telemetry schema with interactive sample-project outputs.

### Version 1.78.0
- **State Isolation & Persistence Hardening**: Resolved issues with Geofence and iBeacon data leaking across project lifecycles. Restructured workspace cleaners, sample loaders, and external project loaders to isolate and clear geographic and beacon telemetry states upon new session creation.

### Version 1.77.0
- **Top Bar Branding Improvements**: Formatted the Act display in the top menu bar to explicitly display the Act number before the Act title (e.g., "ACT 1: THE DEPARTURE") for a more structured, readable presentation.

### Version 1.76.0
- **Target Routing Framework**: Implemented a comprehensive routing management system for physical and location-oriented targeting, accessible via the new Target icon in the system rail.
- **Geofence Definitions**: Added support for defining JSON-structured geofence boundaries with dedicated coordinate inputs and deep-links to geojson.io, allowing node routing rules to logically branch off Inside/Outside states.
- **iBeacon Telemetry integration**: Integrated custom Proximity UUID configurations for iBeacons. Evaluates Immediate, Near, Far, or Unknown signal strengths natively via discrete Node Routing outputs.

### Version 1.75.0
- **Modular Node Interface**: Redesigned the node property editor with a tabbed layout, separating Audio, Display, and Routing configurations for better focus and reduced scrolling.
- **Floating Description Layer**: Moved node descriptions to a contextual floating editor, decluttering the primary interface while keeping detailed notes accessible via the new Quote icon.

### Version 1.74.0
- **Zero-Latency Selection History**: Optimized the selection history recorder to strictly filter out invalid intermediate states during cross-scene navigation, ensuring consistent focus alignment without unrequested auto-selections.

### Version 1.73.0
- **Node Selection Continuity**: Implemented an automated selection engine ensuring focused alignment on scene entry.
- **Hardened History Recorder**: Fixed a critical race condition in the selection history buffer by synchronizing history index dependencies.

### Version 1.72.0
- **Cross-Scene Navigation**: Selection history now persists and orchestrates transitions across scenes and acts, allowing [Ctrl+,] and [Ctrl+.] to reliably restore focus even when moving between different parts of the project structure.

### Version 1.71.0
- **Selection Navigation History**: Implemented a "Breadcrumb" selection history buffer. Users can now toggle between the last 10 singularly selected nodes using `Ctrl+,` (Back) and `Ctrl+.` (Forward) shortcuts.
- **Context Menu Context-Awareness**: The "Duplicate" function is now intelligently disabled (with visual prohibited state) in the context menu for all nodes residing in Step 1, preventing inadvertent violation of origin-step cardinality rules.
- **UI Polishing**: Enhanced Node UI card metadata and selection states to be strictly non-selectable to cursor highlights.

### Version 1.70.0
- **Selection Stability**: Fixed issues where the drag-to-select marquee would occasionally stick to the cursor after releasing the mouse button. Event listeners for panning and selections are now managed natively outside of reactive effect dependency graphs for robust unmounting.
- **Precise Group Deselection**: Dragging a selection box over nodes and then shifting it away consistently and cleanly clears the selection hover sets (previously, the last node exiting the box would occasionally remain anomalously sticky).
- **Hardened Text Isolation**: Applied strict `user-select: none` boundaries across Node UI cards to definitively prevent unwanted text highlighting phenomena when quickly dragging cursors over the workspace canvas.
- **Topological Edge Remapping**: When duplicating or pasting groups of natively-linked nodes, any localized internal interconnects dynamically remap to target the new clones rather than the original source nodes, preventing cross-wired node clones and excessive edge saturation.
- **Step 1 Cardinality Enforcements**: Duplicating or copying and pasting nodes targeting `Step 1` explicitly raises an environment protection alert blocking the transaction, successfully enforcing the rule of one node allowed per origin step index context.

### Version 1.69.0
- **Node Selection Fixes**: Fixed an issue where single-clicking a node inside a selected group failed to clear the surrounding group selection.
- **Drag UI Polish**: The selection "marquee" drag box has been aligned strictly to the cursor pointer and highlights designated nodes progressively in real time.
- **Multi-Node Visual Affordance**: Dragging a group of nodes now visually stacks all participating nodes gracefully under the cursor, with proper canvas transparency to clearly communicate intent.
- **Boundary Collisions**: Addressed anomalous drag behavior causing negatively offset nodes to float persistently outside of standard canvas bounds.

### Version 1.68.0
- **Multi-Node Selection & Manipulation**: Introduced sophisticated drag-box and `Shift + Click` selection paradigms on the workspace to select multiple nodes simultaneously. 
- **Group Group Dragging & Editing**: Selected nodes can now be duplicated, deleted, copied/pasted, and dragged as a unified group, enabling robust bulk-modification capabilities.
- **Intelligent Edge Preservation**: When moving a group of nodes, edges interconnecting the selected nodes strictly preserve their routing topologies, dynamically decoupling only from nodes external to the selection cohort.

### Version 1.67.0
- **Enhanced Search Navigation**: Clicking an Act or Scene search result now automatically opens the respective settings modal, streamlining the editing workflow for project structure entities.

### Version 1.66.0
- **Global Search Overlay Overture**: Added a global search feature to quickly discover and navigate across the entire project structure. Users can invoke the search UI via the new `<Search />` icon in the navigation bar alongside project issues, or via the `Ctrl+s` keybinding.
- **Deep Content Indexing**: The search actively indexes nodes, code references, scenes, and acts. It also scans custom configured node properties, including button labels, variable assignments, inline text descriptions, and linked audio or vtt filenames.

### Version 1.65.0
- **Node Management Fixes**: Resolved a critical issue where ID collisions between duplicated nodes and sample project data caused nodes to disappear or move incorrectly during drag-and-drop.
- **Improved Scoping**: Dragging, duplicating, and deleting nodes now prioritize the current scene context, preventing unintended side effects across multiple scenes.
- **Robust ID Generation**: Implemented a smarter ID counter that automatically adjusts to existing data and avoids the reserved ID range of the sample project.

### Version 1.64.0
- **Granular Font Category Filtering**: Removed the global font category filter and introduced individual category filter dropdowns positioned inline with each typography configuration label (Default, Headings, Subtitles, Buttons), allowing for independent category exploration without UI clutter.
- **Improved Font Loader Compatibility**: Identified and resolved a font loading bug where requesting non-existent numeric weights caused HTTP 400 Bad Request errors (preventing fonts like Aclonica or ADLaM Display from loading). The global GoogleFontLoader now intelligently leverages CSS2 family requests without rigid weight constraints, allowing proper browser fallback and font-weight synthesis.

### Version 1.62.0
- **Typography Formatting Fix**: Fixed an issue where CSS `fontFamily` strings were not properly wrapped in quotes, preventing fonts with spaces (e.g., "Space Grotesk") from rendering correctly on buttons in the Style Settings preview, Node Settings, and Mobile Preview.
- **Project Isolation**: Font selections (and default button settings) are now properly cleared out when starting a new project or switching workspaces. 
- **JSON Export Support**: The chosen Typography configuration is now fully persisted within the `ProjectBackup` string and appropriately exported to standard project JSON files.

### Version 1.61.0
- **Universal Font Loading**: Implemented a dynamic `GoogleFontLoader` that automatically injects required font families into the application. This ensures that selected Google Fonts are correctly rendered in all interface areas, including the Style Settings previews and the mobile preview app, immediately upon selection.

### Version 1.60.0
- **Expanded Typography Control**: Added a new "Headings & Titles" font selector to Style Settings, allowing for distinct character styles for major interface headings.
- **Improved Style Previews**: The Button Preview in Style Settings and the mobile preview app now accurately reflect the selected "Buttons Font" (family and weight).
- **Global Preview Typography**: The mobile preview app now utilizes the project's "Default Text Font" as the primary base font for all interface text, ensuring a consistent and accurate representation of the final project look.

### Version 1.59.0
- **Advanced Typography Suite**: Integrated the `react-fontpicker-ts` library into Style Settings, enabling intuitive real-time previews for Google Fonts.
- **Smart Script Filtering**: Automatically filters the font list based on the project's enabled languages (e.g., Chinese, Japanese, Arabic) to ensure selected fonts fully support the required character sets.
- **Precision Font Categorization**: Introduced a category filter allowing users to browse fonts by style, including Serif, Sans-serif, Handwriting, and Monospace.

### Version 1.58.0
- **Refined Directory Configuration**: Replaced the automated file-upload fallback for the Local Project Directory with a secure, instruction-based workflow. This prevents the browser from attempting to read or "upload" local files, instead guiding the user to provide manual path entries when modern File System APIs are restricted by environment security policies.

### Version 1.57.0
- **Deep-Linking Issues to Modals**: Clicking an issue in the Project Issues panel now automatically opens the relevant settings modal (Project, Act, or Scene Settings) if the issue is context-specific, streamlining the correction workflow.
- **Categorized Issue Labels**: Improved issue list readability by categorizing entries under Project, Act, Scene, or Node contexts.

### Version 1.55.0 (Latest)
- **Enhanced Project Validation**: Expanded the Project Issues feature with comprehensive checks for Act, Scene, and Project-wide settings.
    - **Localized Asset Verification**: Added warnings for Acts and Scenes that have default Display Media but are missing assets for enabled additional languages.
    - **Background Loop Integrity**: Implemented a critical error check for missing default Background Loops, along with warnings for missing localized loop variations.
    - **Governance Checks**: Added validation for Project Settings, ensuring an Access Code is defined (Error) and Authors are credited (Warning).
- **Persistent Access Configuration**: Resolved an issue where the Project Access Code was not correctly persisting across browser sessions.

### Version 1.54.0
- **Immutable Sample Data Archive**: Refactored the help microsite's preview system to pull sample data from version-specific immutable files (e.g., `[version].sample-data.json`) instead of a single global file. This ensures that the "JSON Data Example" viewed in the schema history always remains perfectly synchronized with the corresponding schema definition.
- **Improved Preview Logic**: Optimized the client-side data fetching engine in `layout.njk` to handle version-based snapshots for both formal schemas and narrative data examples.

### Version 1.53.0
- **Style Settings Modal**: Introduced a dedicated modal for project aesthetics, accessible via a new paintbrush icon in the top menu. This separates interface styling from general project configuration for a cleaner workflow.
- **Relocated Styling Controls**: Moved Project Icon, Interface Colors, and Default Button Styling to the new Style Settings modal.
- **Typography Engine**: Added a comprehensive typography interface within the Style Settings modal. Designers can now select Google Fonts (family and weight) for default text, subtitles, and buttons.
- **Local Project Directory**: Introduced a new field in the Project Settings modal to define the local directory for project files. Integrated an OS file dialog for easier directory selection.
- **Improved Settings Organization**: Optimized the Project Settings modal by moving supported languages and project metadata to a more logical 2-column layout.
- **Schema Evolution (v26.05.20.03.34)**: Extended the project schema to support the new typography and local directory settings, including automated migration for existing projects.

### Version 1.52.0
- **Atmospheric Modal Backgrounds**: Replaced the solid black welcome screen backdrop with dynamic, theme-aware linear gradients. The new backgrounds feature deep teals and purples that complement the firefly animations and create a more immersive first impression.
- **"Super Scaled" Modal Transitions**: Implemented a sophisticated entrance and exit animation for the Welcome Screen using `AnimatePresence`. Modals now scale down smoothly from 1.2x on entry and scale up to 1.5x on exit, providing a high-quality, professional feel to the project selection flow.
- **Z-Index Layering**: Optimized the layering of interface elements to ensure the modal content always sits precisely above the animated background effects.

### Version 1.51.0
- **Performance Optimized Background**: Replaced the blurred transparent backdrop on the welcome screen with a solid opaque background (#0a0a0a). This significantly improves graphical rendering performance on lower-end devices while providing a cleaner look for the animated fireflies.

### Version 1.50.0
- **Animated Welcome Screen**: Introduced a magical fireflies animation to the welcome screen backdrop. This adds a subtle, atmospheric feel to the initial entry point of the editor, featuring drifting, glowing particles that respond to the light/dark theme context.
- **Enhanced Backdrop**: Darkened the start modal overlay to make the fireflies and project options stand out more clearly.

### Version 1.49.0
- **User-Friendly Step Numbering**: Renamed "Step 0" to "Step 1" throughout the editor interface. This change ensures that the numbering of workflow columns aligns with natural human counting, making the project structure more intuitive for new users.
- **UI & Logging Consistency**: Updated all tooltips, labels, and change history logs to reflect the new 1-based numbering system while maintaining the underlying architectural logic.

### Version 1.48.0
- **Scene-Specific Entry Points**: Fixed a critical bug where Step 1 (the Entry Point) was being blocked across the entire project if a node already existed in Step 1 of another scene. Users can now correctly add a mandatory entry node to Step 1 for every unique scene in their project.
- **Improved Validation Logic**: Refined the node placement enforcement to be context-aware, ensuring that the "one node per Step 1" rule is strictly applied within each individual scene without interfering with other scenes.

### Version 1.47.0
- **Header Layout Optimization**: Restructured the top menu bar to provide better visual balance. The Project Info and Issues are grouped on the left, while the World Hierarchy (Act/Scene) selector is now perfectly centered. All other utility actions and run controls are aligned to the right.
- **Improved Spacing**: Refined the distribution of vertical dividers to clearly delineate the three functional zones of the editor interface.

### Version 1.46.0
- **Customized Scrollbars**: Refined the visual appearance of scrollbars across the editor. The horizontal bottom scrollbar now matches the vertical right scrollbar in thickness (6px).
- **Themed Scrollbar Colors**: Integrated theme-aware colors for scrollbar thumbs. In Light Mode, scrollbars use a neutral #dddddd / #aaaaaa pairing. In Dark Mode, they feature a deep forest green #2d522e matching validated node borders, with a sharp #447781 hover state.

### Version 1.45.0
- **End Routing**: Added a new routing option called "End". This option allows designers to purposefully conclude the interactive experience at a specific node, stopping any further workflow execution in the mobile preview.
- **Sample Project Update**: Updated the Hero's Journey sample project to utilize the new "End" routing option at the conclusion of Act 3, providing a proper and clean finish to the preview.
- **Validation Continuity**: Verified that the validation engine correctly accepts the new "End" routing type without flagging it as an error for missing outgoing paths.
- **Schema Evolution (v26.05.19.05.15)**: Extended the JSON Schema to recognize `End` as a valid routing type, documenting this change in the help microsite schema history.

### Version 1.44.0
- **Node Shadow Refinement**: Adjusted the physical depth of node cards in light mode by lowering unselected shadows. Selected cards now feature a softer 20% opacity shadow for a more natural lifted appearance.

### Version 1.43.0
- **Node Interaction Enhancements**: Improved the visual feedback for node selection on the canvas. Selected nodes now feature a more pronounced scale, a deeper shadow with a "lifted" vertical offset, and a distinct neon cyan glow when in Dark Mode for maximum visibility.
- **Improved Canvas Depth**: Reduced the shadow intensity on unselected nodes to create a cleaner layout and greater contrast with active elements.

### Version 1.42.0
- **Hierarchy Visibility Fix**: Fixed an issue where the hover state for scene selection in the light theme was nearly invisible. Labels and separators in the hierarchy view have also been optimized for better contrast in both themes.

### Version 1.40.0
- **Top Bar Refinement**: Optimized the top menu bar layout by reducing white space between the project name, History, and Issues icons.
- **Improved Hierarchy**: Added vertical dividers after the Help icon and Act/Scene selector to clearly define interface sections.
- **Icon Organization**: Swapped the positions of the Theme and Help icons for better logical grouping.

### Version 1.39.0
- **Project Issues Panel**: Added a real-time warning/error alert system. Clicking the new Warning icon in the menu bar displays an animated list of cards highlighting issues such as missing localized media and routing errors. Click any issue to jump directly to the offending node for quick corrections.

### Version 1.38.0
- **Sample Project Polish**: Enhanced the Hero's Journey with fully localized strings for both English and Spanish (es-419), including audio files, background media, and interface labels.
- **Dynamic Branching**: Guaranteed that all decision points (buttons) route to unique nodes, ensuring a varied user experience.
- **Expanded Endings**: Added 4 distinct localized endings to the final scene, showcasing narrative variety.

### Version 1.37.0
- **Settings Update**: Updated the built-in Sample Project to include `en-US` as the default language and `es-419` (Spanish) as an additional project language, reflecting the engine's localization capabilities.
- **Schema Evolution (v26.05.19.03.45)**: Extended the project schema to support variable assignments within "Assign Node" events (via `variableName` and `variableValue`), allowing for more concise global state management.
- **Microsite Enhancement**: Added full schema documentation and interactive history for the new v26.05.19.03.45 definition, including a logic-heavy sample project example.

### Version 1.36.0
- **Comprehensive Sample Project**: Significantly expanded the Hero's Journey sample project to ensure every scene contains at least three nodes with branching logic.
- **Advanced Logic Routing**: Implemented full-cycle variable usage where every variable set in Act 1 or 2 is referenced for conditional routing in Acts 2 and 3.
- **Narrative Depth**: Added 4-way branching on the final scene to showcase complex endpoint possibilities and increased display media usage across the entire project.

### Version 1.35.0
- **Documentation Update**: Fully populated the JSON Schema preview systems for the latest official schema (v26.05.18.05.42). Designers can now view the formal schema definition and concrete data examples directly in the help microsite, ensuring accurate project integration.

### Version 1.32.0
- **Audio Engine Stability**: Implemented defensive checks for audio loading and playback. The engine now validates that audio files exist and are not actually HTML error pages (404s) before attempting to decode them, preventing common "Unable to decode audio data" and "getChannelData" errors.
- **Waveform UI Improvement**: The waveform player now validates sources before rendering and provides clear visual feedback if an audio file fails to load.

### Version 1.31.0
- **Routing Strictness**: Enforced stricter routing rules in Buttons and Variable routing. Removed the generic "Next Node" option; users must now select a specific node from the immediate next step. "Next Scene" is only available as a routing option if the current step is the last one in the scene.

### Version 1.30.0
- **Variables Viewer Update**: Redesigned the Variables modal to include a new "Values" column. The table now breaks down each variable by all possible values it can be assigned or referenced. The tooltips for Node numbers have been updated to only trigger when hovering directly over the node number, preventing unwanted popups when hovering the row.

### Version 1.29.0
- **Variables Viewer**: Added a new Variables overview modal accessible via the icon next to Project Settings. The modal allows you to browse variables in the app, see all possible values they are assigned (and by which nodes), and trace where each variable is referenced for routing logic. Includes node navigation and text search.

### Version 1.28.0
- **Dev Server Optimization**: Configured Vite to ignore the `/public/help` directory in its watcher. This prevents unnecessary full-page reloads when documentation is recompiled by Eleventy in the background, significantly improving the development experience for documentation-heavy workflows.

### Version 1.27.0
- **Restore Logic Fix**: Fixed a regression where the "Restore" button on the Welcome Screen stopped working after a workspace cleanup. The autosave system now correctly ignores the empty state created when returning to the Welcome Screen, preserving the user's last valid backup.

### Version 1.26.0
- **Welcome Screen Fixes**: Resolved an issue where the "Unsaved Changes" dialog would appear twice—once when clicking the logo and again when clicking "Open" on the Welcome screen. 
- **Workspace State Management**: The project state is now correctly cleared when a user chooses to proceed to the Welcome Screen, ensuring a clean slate for the next session.
- **Schema Refactoring**: Finalized the schema version to `26.05.18.05.42` using strictly CalVer format as requested, and removed experimental routing types (End Sequence, Link to External).

### Version 1.25.0
- **Validation Logic**: Refactored node validation for multi-language projects to handle potential property missing states.
- **Import State Fix**: Resolved an issue where project versions were incorrectly highlighted red (unsaved) immediately after importing or upgrading a project file.

### Version 1.23.0
- **CalVer Schema Integration**: Standardized the project schema versioning to use Calendar Versioning (e.g., `2026.05.19`), aligning the application's internal detection logic with the reference files in the documentation.
- **Improved Upgrade Workflow**: Fixed a critical bug in the Project Upgrade modal that incorrectly identified the latest schema version and falsely triggered upgrade prompts for recently exported files.
- **Centralized Schema Management**: Refactored the versioning logic into a centralized constant, ensuring consistency across the export, import, and documentation layers of the application.

### Version 1.21.0
- **Inline Schema Definition**: Refactored the core JSON Schema (`/public/schemas/`) to provide an inline, fully nested definition (Acts > Scenes > Nodes) instead of using `$defs` and `$ref`. This more closely aligns the schema syntax with its conceptual hierarchy, removing abstraction for easier parsing and validation workflows.
- **Reference Integrity**: Ensured the latest schema preview explicitly renders this nested architecture directly within the Acts property, confirming the intended structure to outside integrators while keeping compatibility with internal file parsers.

### Version 1.20.0
- **Production-Ready Documentation**: Synchronized the JSON Schema summary with the latest v1.3.0 export format, documenting all properties including localization records, timing configs, and nested hierarchy components.
- **Enhanced Example Data**: Updated the reference example to mirror real-world production data, providing a high-fidelity blueprint for external integrations.

### Version 1.19.0
- **Advanced JSON Schema Specification**: Implemented a comprehensive JSON Schema (Draft 2020-12) for project exports, defining complex relationships, localization records, and nested navigation structures.
- **Improved Data Integrity**: Enhanced the schema definition with reusable definitions ($defs) to accurately model Acts, Scenes, and Nodes, ensuring exported projects match production standards.

### Version 1.18.0
- **Formal JSON Schema Integration**: Replaced generic JSON examples with standard JSON Schema definitions (`$schema`, `$id`, types, etc.) in the documentation. 
- **Tabbed Reference Modal**: Introduced a new interactive previewer that allows developers to toggle between the formal schema definition and concrete JSON data examples for all project versions.

### Version 1.17.0
- **Nested Schema Architecture (v1.3.0)**: Transitioned the project export format to a fully nested hierarchy (Acts > Scenes > Nodes) for improved data integrity and logical clarity in the JSON structure.
- **Enhanced Documentation**: Updated the help microsite with comprehensive, interactive schema previews and stabilized version labeling (YY.MM.DD build version vs v1.X.X schema version).
- **Import/Export Reliability**: Hardened the project loading logic to seamlessly support both legacy flat schemas and the new nested architecture.

### Version 1.16.0
- **Help Site Documentation Audit**: Corrected stale version timestamps in the JSON Schema documentation to reflect the current development year (2026).
- **Interactive Schema Previews**: Populated the schema version history with functional JSON previews, allowing developers to inspect real data structures for both the latest and legacy project formats.

### Version 1.15.0
- **Robust Confirmation Workflow**: Replaced standard browser confirm dialogs with a custom, in-app modal system to guarantee that unsaved change warnings are always visible, even in restricted iframe environments.
- **Unified Navigation Guard**: Applied the new confirmation logic both to the main header logo and the Welcome Screen load action, ensuring consistent work protection across all entry points.

### Version 1.13.0
- **Header Elevation**: Increased the stacking priority of the main navigation header to ensure dropdown menus and popovers correctly overlay the sticky column headers in the editor workspace.

### Version 1.12.0
- **Data Integrity Safeguard**: Added a confirmation dialog when returning to the Welcome Screen from the header logo if the current project has unsaved changes, preventing accidental work loss.

### Version 1.11.0
- **Visual Consistency Reversion**: Restored the original aesthetic design of the Welcome Screen buttons to maintain a unified interface, while preserving the functional improvement for local project loading.

### Version 1.10.0
- **Enhanced Welcome Workflow**: The "Open" action on the Welcome Screen now provides a direct, premium-styled entry point for loading local projects with improved visual feedback and more intelligent unsaved change handling.
- **Micro-nav Reliability**: Further hardened the help site's overlay modal and interactive elements against layout shifts.

### Version 1.9.0
- **Legacy Schema Placeholders**: Replaced mock schema previews with "Schema preview not available" for historical versions to reflect the absence of structural records for those early builds.
- **Micro-nav Reliability**: Further hardened the help site's overlay modal and interactive elements against layout shifts.

### Version 1.8.0
- **Enhanced Modal Interaction**: Fixed issue where schema previews in the version history were unresponsive; improved event handling and cross-browser compatibility for documentation overlays.
- **Header Migration**: Repurposed the logo area to trigger the project management welcome screen, streamlining the workflow for switching or restoring projects.
- **Smart Localization Warnings**: Implemented precise display media validation that flags nodes missing translated visual content when multi-language support is active.

### Version 1.7.0
- **Workflow Navigation**: The header logo area now redirects to the Welcome Screen modal instead of the local file picker, providing a more intuitive project management entry point.
- **Improved Node Validation**: Nodes now show a warning (yellow) state when multi-language is enabled and media is set for the default language but missing for others.
- **Enhanced Documentation Archive**: The Schemas page now exclusively focuses on JSON structure and includes interactive eye icons for full schema previews in an overlay modal.

### Version 1.6.0
- **Localized Media Validation**: Nodes now display a warning (yellow) state if multi-language is enabled and media is set for the default language but missing for others.
- **Interactive JSON Schema Archive**: The schemas page now features full JSON structure previews in an overlay modal, accessible via interactive eye icons in the version history.
- **Focused Schema Documentation**: Removed purely technical TypeScript interfaces from the help site to focus exclusively on the JSON format used for Export/Import.

### Version 1.5.0
- **Hybrid Validation States**: Introduced a new "Warning" (yellow) state for Nodes. This identifies multi-lingual nodes where content is defined for the default language but missing for secondary languages, helping designers catch incomplete translations before export.
- **Interactive Schema Archives**: The Schemas page now features interactive eye icons and version links that reveal full JSON structural previews in a persistent modal interface.
- **Multi-modal Localization**: Enhanced Node display media and button labels with robust multi-language support and smart fallback logic to ensure global compatibility.

### Version 1.4.0
- **Advanced Schema Comparison**: Upgrade project prompt now includes a side-by-side JSON comparison, allowing users to preview structural changes before committing to an upgrade.
- **Enhanced Microsite Theming**: Overhauled the help microsite's dark theme to align with the editor's "Space Black" aesthetic, fixing contrast issues and improving readability.
- **Deep Session Persistence**: Implemented session-level state protection that preserves the workspace environment across automatic theme transitions and unexpected refreshes.

### Version 1.3.0
- **Theme Stability**: App no longer restarts when system color theme changes.
- **Theme Persistence**: Visual theme preferences are now preserved across sessions and automatically synchronized with system settings.

### Version 1.2.0
- **Schema Intelligence**: Implemented a robust JSON validation system that detects project versions and identifies corrupt files.
- **Automated Upgrades**: Projects from older schemas can now be automatically transformed to the latest version via a new side-by-side upgrade prompt.
- **Error Transparency**: Invalid files now display a raw source preview of the first 20 lines to help troubleshoot export issues.
- **Workflow Integrity**: Projects are now validated before loading to ensure state consistency.

### Version 1.1.0
- **Local Persistence**: Introduced an auto-save system that backs up the project to `localStorage`.
- **Project Recovery**: Added a "Restore" button to the welcome screen, allowing users to recover unsaved work after an accidental refresh or server restart.
- **Workflow Stability**: Improved state management to ensure that project settings and narrative logic are preserved across sessions.

### Version 1.0.0
- **Documentation Hub**: Launched the integrated help microsite (Eleventy-powered) providing theme-aware documentation for users.
- **Improved UI Navigation**: Fixed help site routing to prevent interference with the main application layer.
- **Synchronized Previews**: Enhanced the node editor preview to accurately reflect custom button styling and interface colors.

### Version 0.9.0
- **Refined Styling Engine**: Standardized the default appearance of UI components across the workspace.
- **Icon Management**: Overhauled the project icon selection workflow with a dedicated preview UI and Smart File Picker.

### Version 0.8.0
- **Advanced Logic Routing**: Introduced "Variable" routing, allowing story paths to branch dynamically based on global state values.
- **Global Variables**: Implemented the state tracking system for user-driven data persistence during narrative runs.

### Version 0.7.0
- **Project Personalization**: Added comprehensive styling controls for buttons, including hex colors, borders, and typography settings.
- **Localization Refinement**: Improved the swapping of audio assets when switching between project languages.

### Version 0.6.0
- **Scaleable Architecture**: Introduced the Acts and Scenes organization system to manage complex, multi-part interactive projects.
- **Multi-Node Slotting**: Improved the UI for arranging nodes within the timeline columns.

### Version 0.5.0
- **Decision Engine**: Bootstrapped the "Buttons" routing type, supporting multiple branching paths and custom button labels.
- **Timeline Polish**: Enhanced the visual representation of node status and connectivity.

### Version 0.4.0
- **Initial Preview**: Launched the Mobile Client Preview mode for testing projects in a simulated mobile environment.
- **Asset Library**: Added integrated pickers for vocals, sound effects, music, and background images.

### Version 0.3.0
- **Core Timeline Workspace**: Developed the column-based node editor with drag-and-drop support for story mapping.
- **Status Tracking**: Implemented visual indicators for node completion and configuration status.

### Version 0.2.0
- **Routing Basics**: Added "Assign Node" logic to allow linear and simple branching progression.
- **Audio Engine**: Integrated Tone.js for high-fidelity audio playback and transition management.

### Version 0.1.0
- **Project Foundation**: Initial build of the Weave Editor framework, supporting project metadata and basic node persistence.
