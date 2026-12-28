# AQR Astro static delivery

This is a build-only migration. Astro's catch-all static route calls the original React server renderer through the existing tsx/CSS-loader mechanism, using the exact original Vite HTML template. It emits each sitemap/registry route from source. Existing client JS, CSS, media, metadata, standalone pages, API handlers and Vercel routing/security rules are not redesigned. The original Vite build remains a byte-level reference and rollback command. The nested Astro dependencies reuse the reviewed Life Education lock.

`npm run build:astro:deploy` fails if any route is absent, unexpected, or differs by a byte; it also checks all delivered files and reruns original validators. CI runs the original browser accessibility/performance, vocabulary and data-detective tests on Astro output. `.work/parity.json` is the build evidence. To revert the hosting build, set the build command back to `npm run build`. No production contact submissions are needed.
