---
layout: layout.njk
title: JSON Schemas
---

This section outlines the structure of the Weave project file.

### Project Metadata

The root object of the exported JSON file.

| Property | Type | Description |
| :--- | :--- | :--- |
| `projectId` | `string` | The immutable unique identifier for the project, used for publication sync. Must not be empty or blank. |
| `projectName` | `string` | The name of the project. |
| `description` | `string` | A brief synopsis of the experience. |
| `accessCode` | `string` | Optional password/code for project access. |
| `authors` | `string` | Creator credits or studio name. |
| `acts` | `Act[]` | Primary organization (Acts > Scenes > Nodes). |
| `selectedActId` | `string` | The ID of the act to load by default. |
| `projectScheduleType` | `string` | 'User initiated', 'Specified times', or 'Recurring'. |
| `projectTimezone` | `string` | The default IANA timezone identifier (e.g., 'America/New_York') for specified or recurring events. |
| `projectLanguages` | `string[]` | List of supported locale codes (e.g., 'en-US', 'es-419'). |
| `projectCCEnabled` | `boolean` | Indicates if closed-captioning parsing is globally enabled. |
| `projectCharactersEnabled` | `boolean` | Indicates if VTT character simulation metadata is globally enabled. |
| `projectCharacters` | `Character[]` | Configuration definitions for character identifiers, directories, and names. |
| `projectSurveyUrl` | `string` | URL to a webview survey surface. |
| `projectEnableVideoFeedback` | `boolean` | Flag to enable recording of post-experience video testimonials. |
| `projectPhotoConfig` | `object` | Photo capture settings: `capturePrioritization` ('Speed', 'Balanced' or 'Quality'), `jpegQuality` (0 to 1), `resolutionWidth` and `resolutionHeight` in pixels. |
| `interfaceColors` | `object` | Global theme configuration for the player UI. |
| `localProjectDirectory` | `string` | OS path where the project files are stored locally. |
| `projectTypography` | `object` | Default font families and weights for the project. |
| `schemaVersion` | `string` | Technical schema version (e.g., '2026.05.19'). |
| `version` | `string` | Build version identifier (YY.MM.DD.HH.mm). |

### Act Schema

Acts are the top-level narrative segments.

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Unique identifier for the act. |
| `name` | `string` | Display name of the act. |
| `displayImage` | `string` | Background image for act transitions. An asset path (see Asset Paths). |
| `scenes` | `Scene[]` | Interactive scenes contained within this act. |

### Scene Schema

Scenes organize groups of narrative nodes and define the environmental context.

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Unique identifier for the scene. |
| `name` | `string` | Display name of the scene. |
| `displayImage` | `string` | Default background media (image/video). An asset path (see Asset Paths). |
| `backgroundLoop` | `string` | Ambient audio track for the scene. An asset path (see Asset Paths). |
| `fadeInEnabled` | `boolean` | Whether to fade in when entering the scene. |
| `fadeOutEnabled` | `boolean` | Whether to fade out when leaving the scene. |
| `nodes` | `Node[]` | The narrative steps within this scene. |

### Node Schema

The fundamental narrative units that play audio and handle routing.

| Property | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Unique identifier for the node. |
| `title` | `string` | Display name for the node. |
| `code` | `string` | Short reference code (e.g., A1-01). |
| `description` | `string` | Director's notes or scene description. |
| `duration` | `number` | Total duration of the node in seconds. |
| `audioFile` | `string` | Path to the default audio file. An asset path (see Asset Paths). |
| `audioFileLength` | `number` | Length of the audio file in seconds. |
| `audioHold` | `number` | Delay in ms after audio ends before routing. |
| `backgroundVolume` | `number` | 0-100 scaling for background audio. |
| `routingType` | `string` | 'Assign Node', 'Buttons', or 'Variable'. |
| `routingConfig` | `object` | Type-specific configuration (e.g., button list). |
| `audioFiles` | `object` | Localized audio file overrides (locale-key: asset path). |
| `displayImage` | `string` | Default background media for the node. An asset path (see Asset Paths). |
| `displayImages`| `object` | Localized image overrides (locale-key: asset path). |
| `photoOverlay` | `string` | Graphic layered above the node's image or captured photo. An asset path (see Asset Paths). |

### Asset Paths

Every asset reference (`projectIcon`; `displayImage` and `displayImages` on acts, scenes and nodes; `backgroundLoop` and `backgroundLoops` on scenes; `audioFile`, `audioFiles`, `audioVttFile`, `audioVttFiles` and `photoOverlay` on nodes) must be one of the following. A bare filename such as `star.png` is rejected.

| Value | Meaning |
| :--- | :--- |
| `""` or `"None"` | No asset. |
| `folder/file` | A path that includes its category folder (e.g., `backgrounds/harbor.jpg`, `music/loop.wav`, `vocals/narrator.wav`, `icons/star.png`, `overlays/frame.png`). |
| `data:...` | An inline data URI. |

### Interface Colors

Controls the visual theme in the mobile preview.

| Property | Default | Purpose |
| :--- | :--- | :--- |
| `background` | `#09090b` | Main screen background color. |
| `highlights` | `#00E5FF` | Progress bars and active states. |
| `headings` | `#FFFFFF` | Title and important text color. |
| `text` | `#A1A1AA` | Secondary text and status info. |

### Global Button Styling

Shared styles for all choice buttons in the experience.

| Property | Type | Default |
| :--- | :--- | :--- |
| `bgHex` | `string` | Background color. |
| `labelHex` | `string` | Text color. |
| `borderHex` | `string` | Border color. |
| `borderWidth` | `number` | Width in pixels. |
| `borderRadius` | `number` | Corner radius in pixels. |
| `padding` | `string` | CSS padding values (e.g., "16px 24px"). |
| `fontSize` | `string` | Font size (e.g., "14px"). |

### Version History

<details open>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.12.24.06.19')">Schema v26.12.24.06.19 (Latest)</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.12.24.06.19')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Tightened two rules the previous version described but did not enforce. `projectId` must contain at least one non-whitespace character, and every asset reference must be empty, `None`, a `data:` URI, or a path that includes its category folder; bare filenames are rejected. Node `displayImage`, which the editor has always exported, is now declared. No properties were added, removed or renamed. Upgrading assigns a new `projectId` to a project whose id is blank and prefixes any remaining bare filenames.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.06.08.01.47')">Schema v26.06.08.01.47</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.06.08.01.47')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Standardized all asset references with category-prefixed relative paths. Both built-in assets and local custom files now carry their folder mappings (e.g., `music/`, `backgrounds/`) directly in their path properties to ensure safe recursive multipart directory resolution on the server.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.06.06.23.37')">Schema v26.06.06.23.37</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.06.06.23.37')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `projectId` key to uniquely and immutably identify projects for reliable network synchronization.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.06.03.05.15')">Schema v26.06.03.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.06.03.05.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `photoOverlay` configuration option under Node `displayImage` capabilities. It allows placing a graphical semi-transparent mask (e.g., photo frame or visual graphic like polaroids) layered directly above dynamically previewed background mediums or Recently Captured photo surfaces.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.06.03.02.50')">Schema v26.06.03.02.50</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.06.03.02.50')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `projectSurveyUrl` and `projectEnableVideoFeedback` attributes to standardize Post Experience Feedback.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.29.23.56')">Schema v26.05.29.23.56</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.29.23.56')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `projectCharactersEnabled` and `projectCharacters` to define cast assets for VTT cue visual display.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.28.04.15')">Schema v26.05.28.04.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.28.04.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced the `projectTimezone` root property to persist custom IANA timezones (such as America/New_York) for experiences utilizing recurring or specified schedules.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.11.17')">Schema v26.05.26.11.17</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.11.17')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `waitForUserInput` routing configuration parameter, enabling authors to pause node execution indefinitely until explicit user interaction resolves the sequence, even if the primary media asset finishes streaming.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.26.05.05')">Schema v26.05.26.05.05</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.26.05.05')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `projectPhotoConfig` in root configuration handling parameters for image Capture Prioritization, JPEG compression algorithms, and output pixel geometry sizes. Promoted a new `routingType: 'Photo'` capable of dictating camera states and routing users onward post-capture. Added the option for dynamic display surfaces leveraging `displayRecentNodePhotoId` references on downstream nodes to paint previously captured images onto the target scene.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.24.18.01')">Schema v26.05.24.18.01</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.24.18.01')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `projectBarcodes` globally, appended `Barcode` to Node `routingType` array, and added barcode routing constraints.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.23.07.54')">Schema v26.05.23.07.54</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.23.07.54')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced the `prelude` standard act configuration and appended `Wait for Scheduled Run` to the Node `routingType` array.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.22.04.10')">Schema v26.05.22.04.10</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.22.04.10')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced telemetry mappings for physical installations (`projectGeofences`, `projectIBeacons`, `projectIBeaconUUID`), and expanded the node definition to formally support Geofence and iBeacon evaluation states.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.26')">Schema v26.05.20.05.26</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.26')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced project-level closed captioning support (`projectCCEnabled`) and node-level audio VTT file references (`audioVttFile`, `audioVttFiles`).
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.05.15')">Schema v26.05.20.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.05.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Expanded `projectTypography` schema to introduce dedicated style mappings for interface `headings`, maintaining complete backward compatibility.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.20.03.34')">Schema v26.05.20.03.34</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.20.03.34')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `localProjectDirectory` and `projectTypography` settings. This update enables the editor to track the physical storage path for project assets and provides granular control over the font families and weights used across the experience.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.05.15')">Schema v26.05.19.05.15</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.05.15')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced the `End` routing type. The `End` option stops the flow of the experience, preventing any subsequent nodes from executing.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.19.03.45')">Schema v26.05.19.03.45</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.19.03.45')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Extended state management. Introduced `variableName` and `variableValue` fields within the `routingConfig` for "Assign Node" events, enabling nodes to set global variables while transitioning to the target scene.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('26.05.18.05.42')">Schema v26.05.18.05.42</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('26.05.18.05.42')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Simplified routing model. Removed the experimental 'Link to External' and 'End Sequence' types to maintain a more focused and reliable workflow. Every node must now explicitly lead to another node or wait for user interaction via buttons.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.19')">Schema v2026.05.19</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.19')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Inline schema definition. Refactored the core JSON Schema (`/public/schemas/`) to provide an inline, fully nested definition (Acts > Scenes > Nodes) instead of using `$defs` and `$ref`. This more closely aligns the schema syntax with its conceptual hierarchy, removing abstraction for easier parsing and validation workflows.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('2026.05.18')">Schema v2026.05.18</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('2026.05.18')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Major architectural shift to a fully nested hierarchy. Narrative nodes are now directly contained within Scenes, which are contained within Acts. This preserves relational integrity and simplifies parsing for complex projects.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.2.0')">Schema v1.2.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.2.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Expansion of multi-language support (localization) for Node display media and NodeButton labels. Includes fallback logic to default language when localized assets are missing.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.1.0')">v1.1.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.1.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Added project backup metadata (`interfaceColors`, `projectButtonStyling`, `projectIcon`) and support for dynamic narrative routing types. Includes an automated upgrade path from older versions.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('1.0.0')">v1.0.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('1.0.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Initial production-ready schema with integrated help site support, custom button styling configurations, and dynamic variable-based routing mappings.
</details>

<details>
<summary>
    <span style="cursor: pointer;" onclick="event.stopPropagation(); showPreview('0.8.0')">v0.8.0</span>
    <button class="preview-trigger" onclick="event.stopPropagation(); event.preventDefault(); showPreview('0.8.0')" title="Preview JSON Schema">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</summary>
Introduced `routingType: 'Variable'` and `variableMappings` configuration for conditional narrative flow.
</details>
