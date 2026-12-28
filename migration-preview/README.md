# AQR visual shell candidate — integration support only

This source prototype provides a concrete visual target for the principal Astro migration. It does not change the existing site, build, routing, security policy, Vite rollback or deployment configuration. It is not the full migration.

Baseline AQR: 918efd0262022ac79547aff85dd195b521cc4d24. Reference layouts: LifeEducationOrg 9b131acb11e8c997cc0d62017e86d134aacb8de9 (PageShell, SiteNav, SiteFooter, global.css) and Blog-Site 56602f698ba13640a7f1c591846a13ec114475d1 (SiteShell, styles.css). The two existing sites differ in literal header geometry, color and radius; this prototype deliberately takes LE's centered editorial shell as the primary layout reference, the shared Georgia/Inter/dark header/compact menu language, and AQR's blue identity. This is a candidate design choice, not a claim that both references are pixel-identical.

The existing homepage illustration is served directly from the original public asset (Git blob 2fe1fcd6842a4cb20e4db9d368a56b96b252e2f4); no replacement art, personal grades, testimonials or student records. Existing public Grade Tracker, Vocabulary Arcade and Data Detective Lab are promoted. Future testimonial/app content is not fabricated.

Files:
- shell.mjs: server-renderable navigation/layout HTML, with native disclosure menu accessible without client JS, active section treatment and skip link. Can be adapted to Astro markup. mainHtml must be trusted source HTML, not arbitrary user input.
- shell.css: isolated prototype styling. Needs integration against original page-specific CSS to detect collisions.
- home.mjs: prototype home page featuring existing course content and tools. Not a full content/route migration; original source remains authoritative.
- route-fixture.json: exact sitemap route set from the pinned baseline. 
- contract.test.mjs: static branch-side contract tests.
- smoke.mjs: executable Playwright fixture test, using the original public asset. Does not test actual production or app functionality.

From repository root:
```
node --test migration-preview/contract.test.mjs
node migration-preview/home.mjs /tmp/aqr-preview.html
CHROME_PATH=/path/to/chrome node migration-preview/smoke.mjs
```
The static tests passed in the coordinator environment. Browser test execution blocked by missing Chromium executable in this environment; run in an environment with Playwright Chromium or CHROME_PATH. The smoke expects the pinned existing public asset; no live network requests, emails, or student data.

Integration must use actual Astro build, existing 30 routes/discovery and noindex contract, preserve all established functionality/content including non-home pages and Grade Tracker downloads, run existing regressions and full independent gates, take desktop/mobile screenshots against references, obtain exact-head owner approval before merge, and verify actual production. Do not simply copy this fixture to public/ or change the deployment configuration.
