# Weave Creator & Editor Design System

**Version:** 2.0 (Editor-Aligned Alternative)  
**Use for:** Weave Application Interface, Canvas Editor, Sidebar Panel Modules, Interactive Mockups, and Developer Styling Guidelines.  
**Theme Identity:** Cosmic Space-Slate (A hyper-polished, dark creative workspace paired with responsive micro-animations and glowing interactive pathways).

---

## 1. Interface Design Thesis

The Weave Creator Application establishes a premium, professional ecosystem for crafting real-world shared audio adventures. The interface is engineered to feel like a high-end creative workspace—combining the precision of a node-based development tool (like Figma or Unreal Engine's Blueprints) with the accessibility and visual romance of an interactive narrative builder.

The styling avoids generic SaaS UI tropes (like stark gray panels, harsh neon overlays, or playful consumer flat designs). In place of these, it implements deep, spatial layering, high-density typographical hierarchy, and structural visual cues that guide human attention during complex sequence orchestration.

### Core Visual Principles

1. **Space & Depth (The Cosmic Canvas)**  
   The application sits on an ambient deep-space canvas (`#0B1020`). Surfaces and panels float on this dark background using distinct elevation containers, separated by subtle borders (`rgba(249, 250, 251, 0.14)`) to establish functional hierarchies without visual noise.

2. **Cords of Connection (Marching Paths)**  
   In active sequences, routes and connections are symbolized by animated marching-ants vectors (`animate-march` and `animate-slow-dash`). These elements represent synchronized sound paths and directional flow, drawing the creator's eye directly to structural pathways.

3. **Status as Light (Luminous Accents)**  
   Interaction feedback is applied as ambient light, not heavy color panels. Active nodes employ a soft glowing outline (`animate-active-node`), while active states and form focuses glow with premium violet (`#8039FA`) and cyan (`#69C9C3`) rings.

4. **Monochromatic Restraint**  
   Control elements (bars, tabs, inactive buttons, collapsed sections, and dividers) remain strictly monochrome. Saturated brand colors are reserved for primary action triggers (CTAs) and active structural routing.

---

## 2. Dynamic Interface Traits

| Workspace Trait | Visual Expression in App | Interface Implementation | Avoid |
| :--- | :--- | :--- | :--- |
| **Volumetric** | Layered panels with nested containers | Container levels from Lowest to Highest | Flat solid-color columns without depth borders |
| **Conversational** | High-contrast, descriptive labels | "Outfit" subheaders paired with action verbs | Crypter-like jargon or plain text fields |
| **Interactive** | Micro-pulses and springy hovers | Scale-ups, focus glow outlines, outline transitions | Drastic jumps or static clicks |
| **Precise** | Compact density with clean alignment | Grids, monospace indices, clean vertical rails | Sloppy padding, excessive margins in editor panels |

---

## 3. Color System

### 3.1 Spatial Elevation Tokens

Weave uses a semantic tiering system of surfaces to construct clear layer order in dark mode. 

| Token Name | Hex Code | Visual Elevation Role |
| :--- | :--- | :--- |
| `--color-surface-dim` | `#070B14` | Lowest level, background overlays, backdrop dimmers |
| `--color-surface` | `#0B1020` | Main application backdrop, general canvas |
| `--color-surface-bright` | `#101827` | Sub-panels, main sidebar backgrounds, inner workspace panels |
| `--color-surface-container` | `#101827` | Elevated content blocks, inner modal card modules |
| `--color-surface-container-high` | `#151E30` | Field inputs, interactive list items, dropdown lists |
| `--color-surface-container-highest` | `#1a253a` | Hover states of elevated items, popover controls |

### 3.2 Foreground & Boundary Tokens

| Token Name | Code / Value | Visual Role |
| :--- | :--- | :--- |
| `--color-on-surface` | `#F9FAFB` | Primary contrast text, high-readability labels |
| `--color-on-surface-variant`| `rgba(249, 250, 251, 0.72)` | Body text, descriptive help blocks, metadata |
| `--color-outline` | `rgba(249, 250, 251, 0.14)`| Default structural boundaries, nested card borders |
| `--color-outline-variant` | `rgba(249, 250, 251, 0.08)`| Subtle inner-field guidelines, grid rules |

### 3.3 Accent & Indicator Colors

Our primary actions and flow lines employ a vivid, high-saturation triad.

| Token Name | Hex Code | Emotional Role | Application Mapping |
| :--- | :--- | :--- | :--- |
| `--color-primary` | `#8039FA` | Cosmic Violet | Primary brand trigger, active navigation, active nodes |
| `--color-secondary` | `#18A6D4` | Malibu Blue | Connections, links, media indicators, active audio clips |
| `--color-tertiary` | `#69C9C3` | Fresh Cyan | Success, CC/subtitles active, synced manifest feedback |
| `--color-error` | `#FF5252` | Error Red | Destructive deletes, issue panel alerts, validation failure |

### 3.4 Gradients

Gradients should be used with strict discipline, specifically at boundaries of high-impact action:

* **Brand Action Gradient (Buttons):**
  ```css
  background: linear-gradient(90deg, #8039FA 0%, #18A6D4 62%, #69C9C3 100%);
  ```
* **Canvas Dot Grid Grid (Radial Overlay):**
  ```css
  background-image: radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 1px);
  background-size: 32px 32px;
  ```

---

## 4. Typography

Typography in the Weave Creator App is optimized for data density and elegant structural categorization. It pairs geometric headlines with clean readability-focused body fonts.

```css
--font-sans: "Source Sans 3", ui-sans-serif, system-ui, sans-serif;
--font-display: "Comfortaa", "Nunito Sans", system-ui, sans-serif;
--font-label: "Outfit", "Antic", system-ui, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
```

### Typographical Hierarchy Rules

1. **Comfortaa Display (Rounded Bold):**
   * Reserved strictly for the Core Branding, Logo mark, and top-level Page Header Titles (e.g., "WEAVE EDITOR", "PUBLISH PROJECT").
2. **Outfit Sans-Serif (Medium/Semibold):**
   * Used for Section titles, workspace labels, tab headers, modal subtitles, and high-visibility eyebrows. Typically styled with letter-spacing improvements or `tracking-wide`.
3. **Source Sans 3 (Regular/Medium/Bold):**
   * The powerhouse font for all editor inputs, values, buttons, lists, property descriptions, and standard UI copy.
4. **JetBrains Mono (Monospace):**
   * Mapped to technical readouts, timeline indices, coordinates, variable variables/conditions, audio file parameters, and warning logs.

---

## 5. Interaction & Animation Specs

Motion on the canvas is programmatic and structural, representing alive states and synchronized communication lines.

### 5.1 Active Glow Rings (`animate-active-node`)
Used on selected steps or actively previewed nodes to give them an ambient, breathing presence:
```css
@keyframes node-pulse {
  0% { outline: 0px solid rgba(128, 57, 250, 0.4); outline-offset: 0px; }
  50% { outline: 8px solid rgba(128, 57, 250, 0); outline-offset: 2px; }
  100% { outline: 0px solid rgba(128, 57, 250, 0); outline-offset: 0px; }
}
```

### 5.2 Marching Connection Lines (`animate-march` & `animate-slow-dash`)
Indicates dynamic visual flow or active media file syncing pathways within the workspace:
```css
@keyframes march {
  to {
    stroke-dashoffset: -24;
  }
}
@keyframes slow-march {
  to {
    stroke-dashoffset: -48;
  }
}
```

### 5.3 Micro-interaction Hovers
* **Control Buttons & Inputs:**
  Smooth transitions (`transition: all 0.2s ease-in-out`) are required on button backgrounds, panel collapses, list selections, and card outlines.

---

## 6. Structural Layout & Component Guide

### 6.1 Canvas Area
* **Background Grid:** Uses a repeating 32px light/dark radial dot array (`.flow-canvas` or `.flow-canvas-light`).
* **Node Containers:** Rendered with cards featuring responsive shadow styling:
  ```css
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.24);
  ```

### 6.2 Sidebar Property Panels
* **Width Guidelines:**
  * Left Panels (Hierarchy, Acts & Scenes, Flow Navigation): Constrained to `w-72` or `w-80` to preserve the grid canvas.
  * Right Panels (Properties, Audio Mapping, Target Routing): Constrained to `w-96` to provide high density without causing clutter.

### 6.3 Media Picker Controls
* **Media Drag-and-Drop Slots:** Clean, curved borders featuring dashed pattern boundaries. Supported by file upload indicators which explicitly filter HTML-fallback pages from true binary uploads (providing a warning dialog on completion instead of creating mock data).

---

## 7. Quality & Consistency Checklist

Before deploying any changes to the Weave Editor codebase, verify consistency with this system:

- [ ] **Contrast Check:** Are all form descriptions and muted fonts at least `rgba(249, 250, 251, 0.72)` (or higher contrast) over their elevated card frames?
- [ ] **Typographical Integrity:** Are all action labels using the correct `Source Sans 3` and section captions utilizing the custom `Outfit` sans?
- [ ] **Interactive Visual Feedback:** Do interactive buttons include hover scaling, changes in opacity, or subtle edge highlight translations?
- [ ] **Consistent Borders:** Are thin boundary lines styled as `--color-outline` or `--color-outline-variant` without introducing static values outside our standard system?
- [ ] **Asset Validation Guidelines:** Does any file syncing action protect endpoints by validating true content-types instead of standard HTTP page mockups?
