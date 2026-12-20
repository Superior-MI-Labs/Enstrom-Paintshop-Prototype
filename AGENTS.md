# Paintshop prototype coding contract

Read README.md and relevant source/tests. This is an independent illustrative proof of concept, not an approved aircraft configurator or manufacturing specification. Keep catalog, paint/configuration state and renderer contracts shared between the SVG and optional 3D views and all layouts. Do not add a second paint state or claim procedural geometry/finishes are manufacturer-approved.

Use the documented local vendor preparation and `npm test`; for UI/rendering changes run the existing browser smoke test (`npm run test:browser`) with its prerequisites. Inspect actual desktop/mobile layouts, paint interaction and export. Preserve reduced-motion behavior and distinct prototype claims.

## Shared agent-assisted development

Follow the [Superior MI agent-assisted engineering standard](https://github.com/Superior-MI-Labs/.github/blob/main/docs/architecture/AGENT-CODING.md) for coding tasks, within this repository's existing owner, scope and release gates.

- Start from live branch/revision, applicable instructions and relevant source/tests; check ongoing PRs. Clarify the outcome and acceptance evidence; isolate independent changes and keep one owner per responsibility.
- Reproduce or characterize behavior first when feasible; make a focused patch, then run the existing applicable checks. For UI changes, inspect actual local/fixture behavior. Never weaken tests or invent verification.
- Review the exact diff; report revision, checks and actual outcomes, limitations and remaining gates. No new privileges, paid usage, external effects or release authority are granted by these instructions.
