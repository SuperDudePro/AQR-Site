# Data Detective Lab — temporarily unpublished

Owner decision: the four-case activity does not currently warrant a public entry point. Retain `src/DataDetectiveLab.tsx`, `src/DataDetectiveLab.css`, `src/dataDetectiveCases.ts`, and the original `scripts/data-detective-smoke.mjs` unchanged for potential redesign.

The current public build does not import the lab, register its route, link to it, or include it in sitemap/LLM discovery. Direct legacy URLs return the existing nonindexable 404; legacy SPA hash links resolve to Resources. The old lab interaction smoke is intentionally retained but no longer run in public CI. The replacement CI gate verifies absence in delivered assets and public discovery; vocabulary smoke also checks legacy hash navigation.

When reintroducing a materially improved lab, restore intended routes and discovery links explicitly, regenerate the sitemap, and update/reinstate the interaction smoke and retirement assertions. Do not simply expose the existing lab again.

Canonical project: SuperDudePro/Wilbert#438.
