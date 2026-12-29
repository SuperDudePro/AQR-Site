# Accessibility and performance baseline — AQR

Recorded from a clean production build on 2026-09-28. This is an engineering baseline, not an accessibility certification or a user traffic Core Web Vitals dataset.

## Build assets

| Measure | Baseline |
| --- | ---: |
| Initial JavaScript (uncompressed) | 366,117 bytes |
| Initial CSS (uncompressed) | 57,305 bytes |
| All built images (across routes) | 16,160,539 bytes (48 files) |
| Largest built image | 2,512,275 bytes |

AQR_How_It_Works_Banner.png (2.45 MiB); poster previews near 0.5 MiB. The full image set measures the build output, not bytes requested by a particular visitor. AQR poster assets and documents need separate judgment before asset migration.

CI runs `npm audit --audit-level=high` and the established `npm run build` and `npm run audit:quality` on pull requests and main. The script fails if initial JavaScript, CSS, total images, or the largest image exceeds the recorded value by 25% plus a small fixed allowance (32 KiB JS, 16 KiB CSS, 1 MiB image total, 128 KiB largest image). These limits signal material changes rather than targeting a perfect score. Review the effect on a route before accepting an intentional budget increase; refresh with `npm run baseline:quality` only after review.

The browser audit visits every sitemap route at desktop (1365px) and mobile (390px) widths against the built local preview. It runs axe WCAG 2.0–2.2 A/AA and best-practice checks, fails on serious/critical findings, and checks one main landmark, one H1, and first keyboard focus visibility. It also verifies image resource status and type, image alt attributes, and mobile horizontal overflow. This is automated regression coverage, not a manual device or accessibility certification. It writes `quality-report.json` as a CI artifact with all findings and per-route TTFB, DOM content load, FCP, LCP, CLS and resource count. Compare timing reports from equivalent CI runs; lab timings fluctuate, so they are reported rather than hard-gated. LCP/CLS are lab observations and do not represent field Core Web Vitals.

## Manual review when layout, navigation, or forms change

- Tab through navigation, content links, and forms in both directions; activate the skip link and confirm focus stays visible and follows reading order.
- Check header/main/footer landmarks, heading hierarchy, dialog state (if present), and screen-reader names for controls.
- Confirm form instructions, errors, and status changes are associated with inputs and announced as needed, including validation failures. Do not send real submissions during routine review.
- Check informative image descriptions and empty alt text for decorative images; review media and embedded content separately.
- Review text, focus indicators, and icon contrast in light/dark and hover/focus states; inspect narrow mobile widths and 200% zoom.
- For performance changes, inspect route-specific network requests and image dimensions/delivery, and compare CI LCP/CLS with prior reports. If real-user metrics are available, prefer those for prioritization.

This checklist deliberately keeps judgment-heavy accessibility and performance decisions with a human reviewer. The automated sample does not cover every route, every viewport, or every interaction.

## Release audit contract pilot (Wilbert #446)

Run the existing `npm run build:astro:deploy`, `npm run audit:quality`, `npm run test:vocabulary`, and site validation/production smoke workflows; no separate CI schedule is needed. The quality report schema v1 records the checked-out source SHA (null if unavailable), status, failures and each route/viewport's initial and exercised states. Compact navigation is scanned open before Escape closes it; native disclosures are opened and restored through the keyboard, then scanned and checked for mobile overflow. A passing result is not a WCAG certification; keyboard route-focus, screen reader, zoom, documents, privacy and production-specific receipt checks remain explicit review scopes in Wilbert #446. The existing npm high-severity gate is retained for both lockfiles; moderate advisory findings require triage rather than silence. Do not treat a successful scheduled configuration as proof of a future source refresh.


## Wilbert shared quality contract v2

Run the existing build and `npm run audit:quality` (Chrome required). CI uploads `quality-report.json` with schema version, source commit, coverage, explicit PASS/FAIL/INCOMPLETE, initial and expanded-state axe results, overflow and site-specific journey evidence. Serious/critical WCAG and best-practice findings, overflow beyond 4px, missing required states and existing asset budgets fail the run. Manual review and external link checks are not certified by a passing report. All sitemap routes and the static syllabus are checked at both desktop and mobile widths. No additional scheduled CI runs are introduced.
