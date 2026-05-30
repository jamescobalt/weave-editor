# Weave Design System

**Version:** 1.0  
**Use for:** Website, sales pages, landing pages, proposals, experience microsites, and future product-facing UI  
**Brand position:** Done-for-you creative experience design powered by proprietary technology

---

## 1. Brand design thesis

Weave is an immersive audio experience studio for shared real-world adventures. The design system should make Weave feel professional enough for museums, cultural institutions, corporate teams, and event producers, while still carrying a sense of social discovery, movement, and wonder.

The website should not feel like a consumer entertainment app, a crypto startup, an RGB gaming interface, or a generic SaaS platform. It should feel like a premium B2B creative services company that understands the science of fun, attention, memory, group behavior, and human engagement.

### Core design idea

**People + place + story + sound = shared adventure.**

Weave uses proprietary technology to synchronize audio and interaction, but the technology should support the promise rather than dominate it. The visual system should make the experience feel social, spatial, guided, and emotionally memorable.

### Strategic design rules

1. **Sell the experience, not the app.**  
   Do not frame Weave as guest software. Use language like “experience layer,” “technology,” “platform,” “delivery system,” or “proprietary audio technology” only when useful.

2. **Lead with social adventure.**  
   Hero imagery should show multiple people wearing headphones, actively engaging with each other and the environment. Avoid solo-passive gallery viewing as the main metaphor.

3. **Use color as signal, not wallpaper.**  
   The logo and primary CTA can be vivid. Most surfaces, cards, borders, text, icons, and dividers should remain dark, off-white, gray, or monochrome.

4. **Keep the brand premium.**  
   Whimsy should appear through movement, subtle audio wisps, story-path details, and unexpected moments—not through childish graphics, overloaded gradients, or game UI tropes.

5. **Make the digital layer feel embodied.**  
   Screens are not the destination. The design should repeatedly point attention back to real places, real people, and shared presence.

---

## 2. Brand personality in interface form

| Trait | Interface expression | Avoid |
|---|---|---|
| Immersive | Full-width imagery, dark atmosphere, spatial depth, cinematic crops | Busy sci-fi effects, VR clichés |
| Social | Groups, connected participants, shared gestures, collaborative verbs | Isolated solo users, “user” language |
| Playful | Adventure language, movement cues, subtle path motifs | Childish illustration, over-gamified UI |
| Professional | Restrained palette, clear hierarchy, premium whitespace | Party-app framing, excessive neon |
| Human-centered | Faces, body language, physical spaces, emotional outcomes | Tech-for-tech’s-sake diagrams |
| Transformative | Before/after language, “turn places into…” framing | Overpromising magic without practical credibility |

---

## 3. Color system

### 3.1 Core palette

Use dark surfaces as the default for the primary website direction. Bright brand colors should appear sparingly and intentionally.

| Token | Hex | Role |
|---|---:|---|
| `--color-violet` | `#8039FA` | Primary brand accent, logo gradient start, selective emphasis |
| `--color-blue` | `#18A6D4` | Secondary accent, links, indicators, technical trust cues |
| `--color-cyan` | `#69C9C3` | CTA gradient end, success/connection accent, subtle highlights |
| `--color-malibu` | `#68E1FB` | Dark-mode icon accent, ghost buttons, minor highlights |
| `--color-melrose` | `#C2A6FF` | Dark-mode secondary text accent, soft highlights |
| `--color-indigo` | `#262D87` | Dark backgrounds, cards, overlays |
| `--color-athens` | `#E6E7EB` | Light dividers, muted surfaces, secondary borders |
| `--color-off-white` | `#F9FAFB` | Text on dark, light backgrounds |
| `--color-charcoal` | `#070B14` | Primary dark surface |
| `--color-navy` | `#0B1020` | Main page background |
| `--color-panel` | `#101827` | Dark cards and panels |
| `--color-panel-soft` | `#151E30` | Elevated dark cards |
| `--color-border-dark` | `rgba(249, 250, 251, 0.14)` | Dark-mode borders |
| `--color-text-primary` | `#F9FAFB` | Primary dark-mode text |
| `--color-text-secondary` | `rgba(249, 250, 251, 0.72)` | Body copy on dark |
| `--color-text-muted` | `rgba(249, 250, 251, 0.52)` | Captions, footer, supporting text |

### 3.2 Gradients

Gradients should be limited to brand-defining moments.

```css
--gradient-logo: linear-gradient(90deg, #8039FA 0%, #18A6D4 58%, #69C9C3 100%);
--gradient-accent: linear-gradient(90deg, #9A5CFD 0%, #4C85F5 55%, #03B7B2 100%);
--gradient-immersive-glow: linear-gradient(180deg, #2E2D56 0%, #8039FA 48%, #404179 100%);
--gradient-button: linear-gradient(90deg, #8039FA 0%, #18A6D4 62%, #69C9C3 100%);
```

### 3.3 Color usage ratios

For the primary dark website direction:

- **80–90%** deep navy, charcoal, indigo, off-white, gray.
- **8–15%** muted image light, transparent overlays, dark panels.
- **2–5%** bright violet/blue/cyan accents.

### 3.4 Do / don’t

**Do**
- Use full-color logo in the header.
- Use one bright primary CTA per major viewport.
- Use accent color for key verbs, links, selected states, or small icon moments.
- Use monochrome icons by default.

**Don’t**
- Apply gradients to every border, icon, divider, and card.
- Use cyan, purple, and blue equally everywhere.
- Place bright gradient text over complex imagery except for a large hero phrase with strong contrast.
- Use color as decoration when hierarchy does not require it.

---

## 4. Typography

### 4.1 Font direction

| Role | Recommended style | Use |
|---|---|---|
| Display / hero | Comfortaa-style rounded display | Short, confident hero headlines |
| Body / UI | Source Sans 3 or Source Sans Pro | Body copy, captions, paragraphs |
| Navigation / labels | Antic, Outfit, or clean geometric sans | Section labels, nav, eyebrow text |
| Buttons | Antic Slab or geometric sans | Clear CTA labels |

### 4.2 Type scale

```css
--font-display: 'Comfortaa', 'Nunito Sans', system-ui, sans-serif;
--font-body: 'Source Sans 3', 'Source Sans Pro', system-ui, sans-serif;
--font-label: 'Outfit', 'Antic', system-ui, sans-serif;

--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.375rem;   /* 22px */
--text-2xl: 1.75rem;   /* 28px */
--text-3xl: 2.25rem;   /* 36px */
--text-4xl: 3rem;      /* 48px */
--text-5xl: 4rem;      /* 64px */
--text-6xl: 5.25rem;   /* 84px */
```

### 4.3 Typography rules

- Hero headlines should be short and high-impact.
- Use sentence case for most headings.
- Use all caps for navigation, hero moments, small labels, and section markers only.
- Keep line length comfortable: 52–72 characters for body copy.
- Avoid long paragraphs in hero sections.
- Avoid tiny text over images.
- Let the logo carry expressive identity; let typography carry clarity.

---

## 5. Logo system

### 5.1 Primary logo usage

Use the full Weave wordmark when brand recognition matters:

- Website header
- Footer
- Sales deck open/close slides
- Proposal covers
- Social profile headers
- Event signage
- Intro/outro screens

### 5.2 Standalone W mark usage

Use the standalone mark for compact placements:

- Favicon
- App icon, when necessary
- Badges
- Map pins
- Headphone stickers
- UI loading states
- Small section markers
- Watermarks on key art

### 5.3 Clear space

Maintain clear space around the wordmark equal to at least the height of the lowercase **e** in the wordmark. For the standalone mark, use clear space equal to the width of one vertical audio-bar element.

### 5.4 Logo restrictions

Do not:

- Stretch, skew, rotate, or redraw the mark.
- Add shadows that fight the existing dimensionality.
- Place full-color logo on busy photography without a dark overlay.
- Place the logo on saturated gradients that compete with the brand gradient.
- Flatten into arbitrary colors except approved monochrome use.

---

## 6. Imagery and art direction

### 6.1 Image thesis

Weave imagery should show real people in real spaces experiencing something slightly heightened. The best images show **shared attention**: people listening, moving, noticing, pointing, laughing, solving, or discovering together.

### 6.2 Preferred image themes

- Groups wearing headphones while exploring a physical space.
- Guests interacting with architecture, objects, exhibits, props, or each other.
- Subtle luminous audio threads connecting people to place and one another.
- Museums, galleries, city corners, campuses, event spaces, training rooms, and immersive venues.
- Moments of shared discovery, curiosity, awe, surprise, teamwork, and delight.

### 6.3 Avoid

- People staring down at phones.
- Generic headphone stock photography.
- VR goggles as the primary metaphor.
- Solo users isolated from the group.
- Overly fantastical scenes that feel like gaming or fantasy entertainment.
- Overly colorful neon environments that suggest consumer nightlife instead of premium experience design.

### 6.4 Hero image rule

The homepage hero must show a **social adventure**, not passive listening.

Hero imagery should show:

- Multiple participants wearing headphones.
- People connecting to each other and the environment.
- At least one visible interaction: pointing, laughing, moving, gathering, finding, comparing, or reacting.
- A real-world setting: museum, city, event, campus, venue, or training environment.
- Refined audio wisps connecting people, places, and focal objects.

### 6.5 Audio-wisp treatment

Audio wisps are subtle luminous lines that represent synchronized sound, social connection, story routes, and attention.

Use them:

- In hero imagery.
- In occasional section transitions.
- In diagrams that show story + sound + people + place.

Style:

- Thin, elegant, semi-transparent.
- Violet/cyan accents only.
- Purposeful paths, not random decoration.
- Should appear to connect people, spaces, objects, or ideas.

Avoid:

- Dense particle fields.
- Heavy neon ribbons.
- Multiple competing colors.
- Lines that cover faces or reduce legibility.

### 6.6 Reusable image-generation prompt

```text
Create a cinematic, professional photograph for Weave, a done-for-you immersive audio experience company. Show a group of guests wearing headphones actively exploring a real-world space together, such as a museum gallery, cultural district, event venue, campus, or immersive installation. The people should be engaged with each other and the environment: pointing, moving, listening, discovering, reacting, or collaborating. Add subtle luminous audio threads in restrained violet and cyan that connect participants to one another and to key objects or architecture. The image should feel premium, believable, social, and slightly magical, not like a gaming ad or fantasy poster. Use deep navy, charcoal, warm museum lighting, soft depth of field, and high-end editorial composition. Avoid phones, VR goggles, isolated solo users, excessive neon, and childish graphics.
```

---

## 7. Graphic elements

### 7.1 Audio threads

**Meaning:** sound, routes, shared attention, social connection.  
**Use:** thin lines connecting people, objects, rooms, or ideas.  
**Limit:** one strong audio-thread moment per screen area.

### 7.2 Waveform bars

**Meaning:** rhythm, audio status, motion, timing.  
**Use:** dividers, loading states, badges, small UI status indicators.  
**Limit:** small, quiet, secondary.

### 7.3 Woven intersections

**Meaning:** multiple paths or guest experiences interlacing.  
**Use:** key diagrams, hero graphics, premium brand moments.  
**Limit:** sparing; do not turn every section into a woven motif.

### 7.4 Iconography

Icons should be simple, rounded, line-based, and mostly monochrome.

Recommended icon categories:

- Museum / columns
- Ticket / event
- People / team
- Map pin / place
- Ear / listening
- Foot / movement
- Magnifier / discovery
- Star / memory
- Book / story
- Waveform / audio
- Lock / reliability
- Chart / insight

Icon color:

- Default: off-white at 60–72% opacity.
- Highlight: violet or cyan, not both unless selected or active.
- Avoid gradient icons except for rare hero or CTA moments.

---

## 8. Layout system

### 8.1 Grid

Use a centered max-width container.

```css
--container-sm: 768px;
--container-md: 1024px;
--container-lg: 1200px;
--container-xl: 1360px;
--container-hero: 1520px;
```

Desktop grid:

- 12-column layout.
- 24px gutters.
- 64–112px section padding.
- Hero can use full-bleed image with content constrained inside `--container-xl`.

Mobile grid:

- Single column.
- 20px side padding.
- Cards stack vertically.
- Reduce hero image height but preserve social-action composition.

### 8.2 Spacing tokens

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 24px;
--space-6: 32px;
--space-7: 48px;
--space-8: 64px;
--space-9: 96px;
--space-10: 128px;
--space-11: 160px;
```

### 8.3 Section rhythm

Preferred homepage rhythm:

1. Full-width panoramic hero.
2. Experience category cards.
3. Experiential benefits row.
4. Process row.
5. Proprietary technology credibility panel.
6. Final CTA.
7. Footer.

Each section should have enough vertical breathing room that the homepage feels premium and not like a dashboard.

---

## 9. Website information architecture

### 9.1 Primary sitemap

| Page | Purpose |
|---|---|
| Home | Position Weave, introduce markets, communicate the experience value, and drive consultation. |
| Experiences | Market-specific pages for museums, events, training, and venues. |
| How It Works | Explain creative process and proprietary technology in plain language. |
| Why Weave | Differentiate from audio tours, scavenger-hunt apps, screen-first tools, and generic event activities. |
| Work / Concepts | Case studies, sample concepts, prototypes, and use-case gallery. |
| About | Company story, creative philosophy, team, and design principles. |
| Contact | Consultation-oriented lead capture. |

### 9.2 Primary navigation

Recommended top-level nav:

- Experiences
- How It Works
- Why Weave
- Work
- About
- Contact

Optional shorter nav for early launch:

- About
- Services
- Work
- Contact

### 9.3 CTA strategy

Use consultation-oriented CTAs:

- Book a Demo
- Talk to Our Team
- Tell Us About Your Project
- See Experiences
- See Our Approach

Avoid:

- Download the App
- Start Free Trial
- Buy Now
- View Pricing

---

## 10. Homepage specification

### 10.1 Approved homepage direction

Dark-oriented professional homepage with:

- Largely monochromatic navy/indigo palette.
- Centered hero content over a full-width panoramic social-adventure image.
- Refined magical audio wisps connecting participants to each other and the environment.
- Large, confident typography.
- Generous whitespace.
- Experience categories immediately after hero.
- Consultative CTA language.
- Technology presented as credibility, not as the main product.

### 10.2 Homepage section outline

#### Header

- Full-color Weave wordmark left.
- Navigation right.
- One primary CTA.
- Transparent over hero or dark solid surface.

#### Hero

Headline:

> Don’t just guide your guests.  
> Send them on an adventure.

Body:

> Weave turns tours, events, venues, and training spaces into immersive social audio experiences that connect, engage, and spark unforgettable moments.

CTAs:

- Primary: Book a Demo
- Secondary: See Experiences

Hero image:

- Full-width panoramic social-adventure image.
- Multiple participants wearing headphones.
- People interacting with place and each other.
- Refined wisps connecting people/environment.
- Dark overlay for text readability.

#### Experience Categories

Heading:

> Experience Categories

Cards:

1. Museums & Walking Tours  
   Transform exhibits and places into narrative-rich audio journeys that bring history to life.

2. Events & Activations  
   Engage audiences with location-based stories, interactive moments, and shared excitement.

3. Team-Building & Training  
   Strengthen collaboration with immersive challenges and shared discovery.

4. Immersive Venues  
   Create unforgettable experiences inside your venue or attraction.

#### How It Feels

Items:

- Listen — Tune in to stories, sounds, and insights.
- Move — Explore places with purpose.
- Discover — Uncover hidden details and new perspectives.
- Connect — Share moments and play together.
- Remember — Create memories that last.

#### How Weave Works

Steps:

1. Map the Journey  
   We explore your space, audience, and goals.

2. Shape the Story  
   We craft a narrative that fits your place and purpose.

3. Design Interactions  
   We plan playful moments that invite guests to engage.

4. Sync the Audio  
   Spatial audio, triggers, and technology come together seamlessly.

5. Launch & Elevate  
   We go live and help you create moments that last.

#### Technology Panel

Headline:

> Proprietary audio technology that moves people together.

Body:

> Weave synchronizes audio across participants in real time, creating shared experiences that feel effortless, reliable, and unforgettable.

Feature points:

- Perfectly Synced
- Crystal Clear
- Secure & Reliable
- Insightful

#### Final CTA

Headline:

> Ready to create something unforgettable?

Body:

> Let’s weave your story into an experience people will never forget.

CTA:

- Book a Demo

---

## 11. Component system

### 11.1 Header

```css
.header {
  position: absolute;
  inset-block-start: 0;
  width: 100%;
  z-index: 20;
  padding: 28px 48px;
}

.header__inner {
  max-width: var(--container-xl);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
```

Behavior:

- Transparent over hero at top.
- On scroll, shift to dark translucent backdrop with blur.
- Maintain strong contrast.

### 11.2 Buttons

Primary button:

```css
.button--primary {
  background: var(--gradient-button);
  color: #fff;
  border-radius: 999px;
  padding: 14px 26px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 12px 32px rgba(24, 166, 212, 0.18);
}
```

Secondary button:

```css
.button--secondary {
  background: transparent;
  color: var(--color-text-primary);
  border: 1px solid rgba(249, 250, 251, 0.28);
  border-radius: 999px;
  padding: 14px 26px;
}
```

Button rules:

- One primary button per major section.
- Avoid stacking multiple bright buttons.
- Secondary buttons should be mostly monochrome.

### 11.3 Cards

Use cards for market categories and use cases.

```css
.card {
  background: rgba(16, 24, 39, 0.72);
  border: 1px solid rgba(249, 250, 251, 0.14);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.24);
}
```

Card rules:

- Keep card borders subtle.
- Avoid gradient borders by default.
- Use image overlays to keep text readable.
- Use one small accent icon per card.

### 11.4 Section labels

```css
.section-label {
  font-family: var(--font-label);
  font-size: var(--text-xs);
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--color-melrose);
}
```

Use labels sparingly for orientation:

- Experience Categories
- How It Feels
- How Weave Works
- Our Technology

### 11.5 Process timeline

Use a horizontal timeline on desktop and a stacked sequence on mobile.

Desktop:

- Small numbered circles.
- Thin monochrome connector lines.
- Accent only on numbers or active state.

Mobile:

- Stack steps vertically.
- Use a subtle left rail.
- Keep each step short.

### 11.6 Technology credibility panel

Panel should feel calm and reliable, not highly technical.

Structure:

- Left: standalone W mark or abstract woven mark.
- Center: plain-language technology headline.
- Right: 3–4 feature points with small icons.

Avoid:

- Dense system diagrams.
- Code-like visuals.
- App screenshots as the primary technology proof.

---

## 12. Motion and interaction

Motion should feel like guided attention, not spectacle.

### 12.1 Motion principles

- Slow, subtle, atmospheric.
- Use motion to reveal connection and direction.
- Avoid bouncy consumer app animation.
- Respect reduced-motion preferences.

### 12.2 Recommended animations

- Audio wisps slowly drift or pulse along a path.
- Cards lift 2–4px on hover.
- CTA arrow moves 3–6px on hover.
- Section labels fade in softly.
- Process steps reveal sequentially as user scrolls.

### 12.3 CSS motion tokens

```css
--ease-soft: cubic-bezier(0.22, 1, 0.36, 1);
--duration-fast: 160ms;
--duration-med: 280ms;
--duration-slow: 700ms;
```

### 12.4 Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 13. Accessibility

### 13.1 Contrast

- Maintain WCAG AA contrast for all body text.
- Do not place small text over complex imagery without a strong overlay.
- Use non-color cues for active states, progress, warnings, and errors.

### 13.2 Text and readability

- Minimum body text: 16px.
- Minimum nav text: 14px.
- Avoid long all-caps paragraphs.
- Line height should generally be 1.4–1.65.

### 13.3 Interactions

- All interactive elements need visible focus states.
- Hit targets should be at least 44px high.
- Buttons and links must have accessible names.

### 13.4 Imagery

Alt text should describe the business-relevant meaning of the image, not just visual contents.

Example:

```html
<img alt="A group of museum guests wearing headphones exploring a gallery together while subtle audio threads connect them to the space." />
```

---

## 14. Copy and language rules

### 14.1 Preferred terms

Use often:

- immersive
- interactive
- shared
- social
- guided
- story
- sound
- space
- presence
- discovery
- adventure
- real-world
- experience design
- audio-first

Use carefully:

- platform
- technology
- app
- gamification
- escape room
- audio tour
- AR/VR comparisons

Avoid or limit:

- metaverse
- screen-first
- mobile-first
- scavenger hunt app
- passive listening
- users complete tasks on phones

### 14.2 Audience terms

- Default: guests.
- Training context: participants.
- Infrastructure context only: users.

### 14.3 Messaging pillars

1. **Real-world immersion**  
   Weave enhances actual places instead of replacing them with screens.

2. **Social interaction**  
   Weave creates collaboration, surprise, conversation, and shared discovery.

3. **Game-inspired exploration**  
   Weave uses missions, roles, choices, prompts, timed reveals, and team objectives.

4. **Flexible experience design**  
   Weave adapts to museums, events, training, venues, branded experiences, and educational programs.

5. **Digital tools that deepen presence**  
   Technology should make guests more present and connected, not less.

---

## 15. Page-specific implementation notes

### 15.1 Home

Primary job:

- Explain what Weave is.
- Make the experience feel emotionally compelling.
- Establish B2B credibility.
- Drive consultation.

Must include:

- Social-adventure hero.
- Market categories.
- Experience benefits.
- Process.
- Technology credibility.
- Consultation CTA.

### 15.2 Experiences

Use four market pages or sections:

- Museums & Walking Tours
- Events & Activations
- Team-Building & Training
- Immersive Venues

Each should include:

- Market-specific hero.
- Buyer problem.
- Guest experience promise.
- Example concepts.
- Process and CTA.

### 15.3 How It Works

Tone:

- Clear, calm, consultative.

Sections:

1. Discovery
2. Experience strategy
3. Story and sound design
4. Interaction design
5. Technology setup
6. Launch support
7. Measurement and iteration

### 15.4 Why Weave

Differentiate against:

- Passive audio tours
- Screen-first apps
- Scavenger-hunt tools
- Generic team-building
- One-off event gimmicks

Emphasize:

- Shared presence
- Real-world attention
- Done-for-you creative design
- Proprietary synchronization
- Social memory

### 15.5 Work / Concepts

Until formal case studies exist, use concept-led proof:

- Sample experience concepts
- Prototype scenarios
- Use-case gallery
- Experience diagrams
- Concept cards

### 15.6 Contact

Contact should feel like consultation, not a software signup.

Form fields:

- Name
- Organization
- Email
- Role
- Experience type
- Location / venue
- Timeline
- What are you hoping to create?

CTA:

- Tell Us About Your Project

---

## 16. CSS starter tokens

```css
:root {
  color-scheme: dark;

  --color-violet: #8039FA;
  --color-blue: #18A6D4;
  --color-cyan: #69C9C3;
  --color-malibu: #68E1FB;
  --color-melrose: #C2A6FF;
  --color-indigo: #262D87;
  --color-athens: #E6E7EB;
  --color-off-white: #F9FAFB;

  --color-charcoal: #070B14;
  --color-navy: #0B1020;
  --color-panel: #101827;
  --color-panel-soft: #151E30;
  --color-border-dark: rgba(249, 250, 251, 0.14);
  --color-text-primary: #F9FAFB;
  --color-text-secondary: rgba(249, 250, 251, 0.72);
  --color-text-muted: rgba(249, 250, 251, 0.52);

  --gradient-logo: linear-gradient(90deg, #8039FA 0%, #18A6D4 58%, #69C9C3 100%);
  --gradient-button: linear-gradient(90deg, #8039FA 0%, #18A6D4 62%, #69C9C3 100%);

  --font-display: 'Comfortaa', 'Nunito Sans', system-ui, sans-serif;
  --font-body: 'Source Sans 3', 'Source Sans Pro', system-ui, sans-serif;
  --font-label: 'Outfit', 'Antic', system-ui, sans-serif;

  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-xl: 32px;
  --radius-pill: 999px;

  --shadow-card: 0 24px 80px rgba(0, 0, 0, 0.24);
  --shadow-cta: 0 12px 32px rgba(24, 166, 212, 0.18);

  --ease-soft: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-fast: 160ms;
  --duration-med: 280ms;
  --duration-slow: 700ms;
}
```

---

## 17. Quality checklist

Before publishing any Weave design, confirm:

- [ ] Does the page sell done-for-you creative services, not software?
- [ ] Is technology presented as a credibility layer rather than the main headline?
- [ ] Does the hero show a social adventure with multiple people?
- [ ] Are people connecting to place and each other?
- [ ] Are bright colors used sparingly?
- [ ] Does the page feel B2B and premium rather than B2C entertainment?
- [ ] Are icons, borders, and dividers mostly monochrome or muted?
- [ ] Is the copy concise and consultative?
- [ ] Are CTAs consultation-oriented?
- [ ] Is the visual hierarchy clear at a glance?
- [ ] Is text readable over imagery?
- [ ] Are accessibility rules met?

---

## 18. Governance defaults

| Question | Default answer |
|---|---|
| Are we selling software? | No. We sell done-for-you creative experience design powered by proprietary technology. |
| Should we mention the app? | Only when necessary. Prefer “technology,” “platform,” “experience layer,” or “delivery system.” |
| Should pricing be visible? | No. Use consultation-based CTAs. |
| Should the site feel playful? | Yes, through wonder, adventure, social discovery, and game-inspired interaction—not childish graphics. |
| How much color should we use? | Restrained. Bright colors highlight key actions and meaning; they should not dominate the page. |
| What is the hero image rule? | Show a social adventure: people wearing headphones actively connecting with each other and the place. |
| What is the company's name? | Weave for short and the full legal name is "Weave by Clever Adventure, Inc." |
