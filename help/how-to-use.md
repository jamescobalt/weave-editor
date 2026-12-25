---
layout: layout.njk
title: How to Use Weave
---

Create immersive, interactive real-world adventures by following this structured design workflow. Weave is built to support the delivery of synchronized audio experiences that connect guests to their environment and each other.

### Introduction to Experience Design

Building an experience in Weave is about choreographing attention, movement, and sound. Our interface is designed to help you organize a narrative that unfolds in physical space, keeping guests engaged without pulling them into their screens.

### 1. Global Setup: The Foundation

Before crafting individual beats, it is essential to establish the overarching parameters of your project.

#### Project Settings (Ctrl+P)
- **Why it exists**: Defines the identity and core behavior of your experience.
- **Possibilities**: Set the project title, author, and primary language. This forms the metadata guests will see.
- **Limitations**: Modifying these mid-project won't break existing content, but maintaining a clear, final title early prevents confusion.

#### Appearance (Ctrl+A)
- **Why it exists**: Controls the visual layer of the delivery system. Even though Weave emphasizes keeping eyes in the physical world, the brief moments guests interact with the app must align with your brand.
- **Possibilities**: Configure themes, primary colors, and logo assets that guests will see when starting the experience or making key choices.
- **Limitations**: The goal is a distraction-free UI. You cannot build deep, multi-page app navigation—the focus remains firmly on audio and the physical world.

#### Environmental Setup: Timezones & Scheduling
- **Why it exists**: Ensures synchronized, shared experiences map correctly to local reality.
- **Possibilities**: Set the Project Timezone to reflect the physical venue. Use scheduling blocks (either at specific dates/times or recurring intervals) to automate when the experience is available or when live runs occur.
- **Limitations**: Timezones must be accurate to ensure proper scheduled launches across different participant devices.

### 2. Organizing the Journey: Acts and Scenes

With settings established, you will architect the flow of your journey.

#### Acts
- **Why it exists**: Acts serve as the macro-structure of your narrative, allowing you to sequence large blocks of the experience effectively.
- **Possibilities**: Use Acts to separate major physical locations (e.g., "The Grand Hall", "The Garden") or narrative chapters (e.g., "Introduction", "The Climax").
- **Limitations**: Acts flow sequentially by default. You cannot jump backwards to previous Acts once completed.

#### Scenes
- **Why it exists**: Scenes are the micro-locations or specific moments within an Act.
- **Possibilities**: Group related interactive beats together. A scene might represent a single exhibit or a timed collaborative challenge involving multiple team members.
- **Limitations**: Scene management must stay focused. Too many scenes in one act can over-complicate the visual timeline.

### 3. Crafting the Experience: Nodes and Audio

Nodes are the fundamental interactive moments of your shared adventure.

#### Adding Nodes
- **Why it exists**: Nodes represent a single state in time—a piece of audio playing, a decision point, or an environmental cue.
- **Possibilities**: Drag and drop nodes into your scenes. Select sample audio. Create nodes that play background ambiance while specific dialogue triggers.
- **Limitations**: A node is a distinct step. If an audio file spans multiple interactive touchpoints, it should be split into discrete nodes synchronized to physical movement.

#### Synchronizing Audio
- **Why it exists**: This is the heart of Weave. Audio connects people to place.
- **Possibilities**: Upload and assign audio tracks to nodes. Utilize varying layers (voice-over, environment, effects) that build tension and guide guests’ attention to specific physical objects or each other.
- **Limitations**: Weave optimizes audio delivery, but ensure your files are cleanly edited and volume-balanced before importing for best results in field tests.

#### Using Your Own Media
- **Why it exists**: Browsers do not tell the editor where a file on your computer is stored, so it can only read your media from a folder you choose.
- **Possibilities**: Choose the folder under **Project Settings → Media Folder**, or directly in any file field. Its audio, images, videos and captions, including those in subfolders, then appear in the file lists, play in the preview and are uploaded when you publish. Audio lengths are measured for you.
- **Limitations**: The folder is chosen once per project and browser. Your browser may ask you to allow access again after a restart, and Firefox and Safari ask you to choose the folder again after every reload.

### 4. Dynamic Interaction: Routing and Variables

Engagement requires agency. You can craft paths that react to guests' choices.

#### Variable Management (Ctrl+V)
- **Why it exists**: Allows the experience to "remember" guest actions.
- **Possibilities**: Track points in a scavenger hunt, remember past dialogue choices, or record which path a team chose.
- **Limitations**: Variables are currently simple key-value pairs (strings) and evaluated globally across the current session.

#### Setting Routing Rules
- **Why it exists**: Dictates how guests progress from the current Node to the next point in the journey.
- **Possibilities**:
  - **Assign Node**: Move seamlessly to the next track. Ideal for linear story segments.
  - **Buttons**: Present the guests with deliberate choices (e.g., "Investigate the door", "Open the chest").
  - **Variable Path**: Automatically route guests based on previous actions. (e.g., If `has_key` is true, route to "Unlock Node").
- **Limitations**: Avoid creating "dead ends." Ensure all custom routing networks eventually funnel back into the main timeline or offer a satisfying conclusion.

### 5. Finalizing the Shared Adventure

#### Target Routing (Ctrl+T)
- **Why it exists**: Provides an overview of the complex connections you have made.
- **Possibilities**: Verify that every branch connects correctly and that no paths are broken.

#### The Mobile Client & Preview
- **Why it exists**: Experiences must be felt to be understood.
- **Possibilities**: Use the built-in preview to rehearse the narrative flow, test variable conditions, and confirm audio timing.
- **Limitations**: The desktop preview simulates the flow. Always run a dress rehearsal in the actual physical venue to verify timing, walking distances, and audio clarity.

#### Publishing
- **Why it exists**: Sends your project and its media to the Production or Test platform.
- **Possibilities**: Uploads are retried when the connection drops. If some files still do not arrive, they are listed and you can send just those again.
- **Limitations**: **Wipe & Replace** clears all files in the bucket before uploading. The editor asks you to confirm, and tells you first if any of your files can't be read.

### Keyboard Shortcuts Reference

Accelerate your workflow with these keyboard shortcuts:

#### Interface Panels
| Action | Shortcut |
| :--- | :--- |
| **Project Settings** | <kbd>Ctrl</kbd> + <kbd>P</kbd> |
| **Appearance** | <kbd>Ctrl</kbd> + <kbd>A</kbd> |
| **Variables Setup** | <kbd>Ctrl</kbd> + <kbd>V</kbd> |
| **Target Routing Overview** | <kbd>Ctrl</kbd> + <kbd>T</kbd> |
| **Project Issues** | <kbd>Ctrl</kbd> + <kbd>I</kbd> |
| **Version History** | <kbd>Ctrl</kbd> + <kbd>H</kbd> |

#### Workspace Commands
| Action | Shortcut |
| :--- | :--- |
| **Close active modal** | <kbd>Esc</kbd> |
| **Delete selected node** | <kbd>Delete</kbd> |
| **Copy node** | <kbd>Ctrl</kbd> + <kbd>C</kbd> / <kbd>Cmd</kbd> + <kbd>C</kbd> |
| **Cut node** | <kbd>Ctrl</kbd> + <kbd>X</kbd> / <kbd>Cmd</kbd> + <kbd>X</kbd> |
| **Multi-select items** | <kbd>Shift</kbd> + <kbd>Left Click</kbd> and <kbd>Shift</kbd> + <kbd>Click+Drag</kbd> |
| **Undo history step** | <kbd>Ctrl</kbd> + <kbd>&lt;</kbd> |
| **Redo history step** | <kbd>Ctrl</kbd> + <kbd>&gt;</kbd> |
| **Export current project** | <kbd>Ctrl</kbd> + <kbd>E</kbd> |
| **Test/Run experience** | <kbd>Ctrl</kbd> + <kbd>R</kbd> |
