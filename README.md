# Enstrom Paintshop — independent proof of concept

A static aircraft paint configurator by Superior MI Labs. Not an official Enstrom product. Aircraft illustrations and paint schemes are conceptual, not production geometry or approved paint specifications.

## Run
Open index.html or serve the directory with any static web server. GitHub Pages deploys main using the included workflow. No build dependencies or backend.

## Intro
Place the supplied original MP4 at assets/loading.mp4. The loader plays muted once per session, allows skipping/replay, honors reduced motion, and falls back to a short branded screen if media is unavailable. The original binary is not included in this commit.

## Architecture
studio.js defines aircraft catalog, livery region paths, palettes and configuration state. Renderer uses SVG profile geometry as a replaceable proof-of-concept adapter. 480B variants share one illustrative silhouette; piston silhouettes are provisional. No 3D rotation or certified colors. The opposite profile is mirrored. Switching livery intentionally applies its default palette. JSON export and local save are client-side.

## Next
Replace profile geometry with approved CAD-derived GLB aircraft and UV paint masks; verify livery compatibility and color codes with Enstrom; replace concept emblem with approved brand assets.

Aircraft lineup reference: https://enstromhelicopter.com/helicopters/
