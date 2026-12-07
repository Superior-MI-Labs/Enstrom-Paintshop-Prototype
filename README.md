<div align="center">

<a href="https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/"><img src="assets/studio-banner.svg" alt="Enstrom Paintshop — independent design studio concept" width="100%"></a>

### A new way to envision your aircraft.

**[Launch the live Paintshop studio →](https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/)**

[![Deploy Paintshop](https://github.com/Superior-MI-Labs/Enstrom-Paintshop-Prototype/actions/workflows/pages.yml/badge.svg)](https://github.com/Superior-MI-Labs/Enstrom-Paintshop-Prototype/actions/workflows/pages.yml)
![Stage](https://img.shields.io/badge/Stage-Proof%20of%20Concept-2477b8)
![Platform](https://img.shields.io/badge/Platform-Web-35485a)
![Renderer](https://img.shields.io/badge/Renderer-SVG%20%2B%20Three.js-35485a)

</div>

---

## The experience

Enstrom Paintshop is an independent proof of concept for a premium aircraft personalization experience. Inspired by automotive configurators, it brings aircraft selection, exterior design, and custom paint colors together in a single interactive showroom.

| 01 · Aircraft | 02 · Design | 03 · Colors | 04 · Review |
| :--- | :--- | :--- | :--- |
| Choose a model | Select a livery | Apply a palette or mix your own colors | Inspect and export |

### Prototype capabilities

- Cinematic startup on every page load using the supplied Paintshop MP4; skip, replay, and reduced-motion support.
- Five aircraft selections and five conceptual liveries with one to five color regions.
- Six coordinated palettes, individual custom colors, four illustrative finish treatments, and instant preview updates. Paint colors are preserved when switching liveries.
- Left/right illustrative profiles, zoom, fullscreen, local configuration persistence, JSON/SVG export, and a 1920 × 1080 PNG presentation sheet.
- Aircraft-focused showroom with top-step navigation, dark studio and neutral viewing backgrounds, and responsive desktop and mobile layouts.
- Optional **3D orbit** preview with mouse/touch rotation, zoom, shared paint masks and physically based illustrative finish settings. The SVG profile remains the default and fallback. No account, installation, or backend required.

## Presentation layouts

Use the three layout buttons in the header to switch the same aircraft configurator between professional presentation concepts:

| Layout | Experience |
| :--- | :--- |
| **Studio** | Dark cinematic showroom, top navigation, right-side customization |
| **Gallery** | Light editorial website, wide aircraft stage, lower selection cards |
| **Workshop** | Compact technical workspace with left-side customization and a desktop navigation rail |

Layout preferences persist locally, independently of aircraft and paint selections. All three layouts share the same live 2D/3D renderer, workflow and export controls; on mobile, controls reflow into a single-column experience.

## Demonstration walkthrough

1. Open the [live studio](https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/) and let the cinematic introduction play.
2. Choose a presentation layout in the header. Select **Reset** for the standard demonstration configuration, then select **3D orbit** and **Front ¾**.
3. Choose an aircraft and a paint design. Switch between the Glacier and Crimson palettes to demonstrate live customization.
4. Select an illustrative finish, customize a paint region, and inspect the aircraft in the studio and neutral viewing environments.
5. Select **Review design** and download the presentation PNG or configuration JSON.

The proof of concept demonstrates customer-facing interaction and visual customization. Production readiness, approved aircraft models, paint matching, pricing, ordering and manufacturer integrations are deliberately outside this demonstration's scope.

## Development direction

| Milestone | Status |
| :--- | :--- |
| Core showroom and paint system | Implemented |
| Cinematic introduction | Integrated |
| GitHub Pages publication | Enabled |
| Accurate aircraft assets | Planned |
| Real-time 3D and physically based paint materials | Experimental concept renderer |
| Manufacturer-approved liveries and paint catalog | Planned |

## Architecture

Aircraft definitions, paint-region geometry, palette data, and configuration state are separate from the presentation logic in the current lightweight implementation. The default SVG profile renderer and optional Three.js renderer consume the same paint paths, palettes, finish selection and glazing definitions. The 3D renderer uses provisional procedural meshes and a projected paint texture, not approved CAD geometry. Future GLB/UV assets should replace the provisional geometry without changing the customization contract. Three.js is pinned and bundled locally during publication; no runtime CDN is required.

```text
index.html                    Studio layout
studio.css                    Shared visual system
studio.js                     Catalog, state, SVG renderer and interactions
showroom3d.mjs                Optional 3D rendering adapter
scripts/prepare-vendor.mjs    Local Three.js packaging
tests/                       Regression, geometry and Chromium browser checks
assets/loading.mp4            Supplied cinematic introduction
assets/studio-banner.svg       Repository presentation
.github/workflows/pages.yml   GitHub Pages deployment
```

## Run locally

```bash
git clone https://github.com/Superior-MI-Labs/Enstrom-Paintshop-Prototype.git
cd Enstrom-Paintshop-Prototype
npm install --ignore-scripts
npm run prepare:vendor
npm test
python3 -m http.server 8000
```

Open http://localhost:8000. The site deploys automatically from `main` through GitHub Actions. The publication workflow verifies the configuration logic, procedural meshes, WebGL render output, camera and paint changes, PNG export, and mobile layout. Browser qualification screenshots of every layout on desktop and mobile, and an exported presentation, are attached to the workflow run.

## Prototype scope

This is an independent concept developed by **Superior MI Labs**, not an official Enstrom Helicopter Corporation product or endorsed configurator. Aircraft profiles, branding treatments, liveries, colors and finish effects are illustrative; the opposite SVG profile is mirrored, and 480B variants share geometry. The 3D preview is a procedural concept, not a verified or photorealistic replica. This is not a manufacturing specification. Approved aircraft models, official brand assets, and paint compatibility data are required before production use.

Aircraft reference: [Enstrom Helicopter Corporation](https://enstromhelicopter.com/helicopters/).

---

<div align="center">

**[Open the live studio](https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/)** · [Superior MI Labs](https://github.com/Superior-MI-Labs)

</div>
