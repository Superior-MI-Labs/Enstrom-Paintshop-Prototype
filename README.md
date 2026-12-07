<div align="center">

<a href="https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/"><img src="assets/studio-banner.svg" alt="Enstrom Paintshop — independent design studio concept" width="100%"></a>

### A new way to envision your aircraft.

**[Launch the live Paintshop studio →](https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/)**

[![Deploy Paintshop](https://github.com/Superior-MI-Labs/Enstrom-Paintshop-Prototype/actions/workflows/pages.yml/badge.svg)](https://github.com/Superior-MI-Labs/Enstrom-Paintshop-Prototype/actions/workflows/pages.yml)
![Stage](https://img.shields.io/badge/Stage-Proof%20of%20Concept-2477b8)
![Platform](https://img.shields.io/badge/Platform-Web-35485a)
![Dependencies](https://img.shields.io/badge/Runtime-No%20dependencies-35485a)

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
- Aircraft-focused showroom with top-step navigation, dark studio and neutral viewing backgrounds, and responsive desktop and mobile layouts. No account, installation, or backend required.

## Development direction

| Milestone | Status |
| :--- | :--- |
| Core showroom and paint system | Implemented |
| Cinematic introduction | Integrated |
| GitHub Pages publication | Enabled |
| Accurate aircraft assets | Planned |
| Real-time 3D and physically based paint materials | Planned |
| Manufacturer-approved liveries and paint catalog | Planned |

## Architecture

Aircraft definitions, paint-region geometry, palette data, and configuration state are separate from the presentation logic in the current lightweight implementation. The SVG profile renderer is provisional; the longer-term goal is to replace it with approved geometry and UV paint masks while preserving the configuration contract.

```text
index.html                    Studio layout
studio.css                    Shared visual system
studio.js                     Catalog, state, renderer and interactions
assets/loading.mp4            Supplied cinematic introduction
assets/studio-banner.svg       Repository presentation
.github/workflows/pages.yml   GitHub Pages deployment
```

## Run locally

```bash
git clone https://github.com/Superior-MI-Labs/Enstrom-Paintshop-Prototype.git
cd Enstrom-Paintshop-Prototype
python3 -m http.server 8000
```

Open http://localhost:8000. The site deploys automatically from `main` through GitHub Actions.

## Prototype scope

This is an independent concept developed by **Superior MI Labs**, not an official Enstrom Helicopter Corporation product or endorsed configurator. Aircraft profiles, branding treatments, liveries, colors and finish effects are illustrative; the opposite profile is mirrored, and 480B variants share geometry. This is not a manufacturing specification. Approved aircraft models, official brand assets, and paint compatibility data are required before production use.

Aircraft reference: [Enstrom Helicopter Corporation](https://enstromhelicopter.com/helicopters/).

---

<div align="center">

**[Open the live studio](https://superior-mi-labs.github.io/Enstrom-Paintshop-Prototype/)** · [Superior MI Labs](https://github.com/Superior-MI-Labs)

</div>
