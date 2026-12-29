import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
// The checked-in sitemap is validated against the route registry during the build.
// Audit every sitemap route directly so new pages cannot be omitted from a manual list.
const routes = [...readFileSync(join(root, 'public/sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)]
  .map(([, loc]) => new URL(loc.trim()).pathname);
assert.ok(routes.length > 0, 'Quality audit requires at least one sitemap route');
assert.equal(new Set(routes).size, routes.length, 'Quality routes contain duplicates');
const baselinePath = join(root, 'scripts/quality-baseline.json');
const mode = process.argv[2] || '--check';
const output = join(root, 'quality-report.json');
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const initial = [...html.matchAll(/<(?:script|link)\b[^>]+(?:src|href)="(\/assets\/[^\"]+\.(?:js|css))"/g)]
  .map(([, asset]) => asset);
assert.ok(initial.some((asset) => asset.endsWith('.js')), 'Missing initial JavaScript');
const sizes = Object.fromEntries(['js', 'css'].map((type) => [type, initial.filter((asset) => asset.endsWith(`.${type}`))
  .reduce((sum, asset) => sum + statSync(join(dist, asset)).size, 0)]));
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? files(path) : [path];
});
const images = files(dist).filter((path) => /\.(avif|gif|jpe?g|png|webp)$/i.test(path));
sizes.images = images.reduce((sum, path) => sum + statSync(path).size, 0);
sizes.largestImage = Math.max(0, ...images.map((path) => statSync(path).size));
sizes.imageCount = images.length;

if (mode === '--record') {
  writeFileSync(baselinePath, `${JSON.stringify({ recorded: new Date().toISOString().slice(0, 10), sizes }, null, 2)}\n`);
  console.log(`Recorded built-asset baseline: ${JSON.stringify(sizes)}`);
  process.exit(0);
}
assert.equal(mode, '--check', 'Use --record or --check');
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8')).sizes;
for (const [type, allowance] of [['js', 32768], ['css', 16384], ['images', 1048576], ['largestImage', 131072]]) {
  const limit = Math.ceil(baseline[type] * 1.25 + allowance);
  assert.ok(sizes[type] <= limit, `${type}: ${sizes[type]} bytes exceeds baseline ${baseline[type]} + 25% + ${allowance} bytes`);
}

const origin = 'http://127.0.0.1:4173';
const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--strictPort'],
  { cwd: root, stdio: 'pipe', detached: true });
let serverError = '';
server.stderr.on('data', (part) => { serverError += part; });
const axeSource = readFileSync(join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
const failures = [];
let sourceSha = null;
try { sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* no checkout identity: explicit null */ }
const report = { schemaVersion: 1, sourceSha, site: JSON.parse(readFileSync(join(root, 'package.json'))).name, sizes, routes: [], failures };
const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const scanState = async (page, label, state) => {
  const result = await page.evaluate((tags) => window.axe.run(document, {
    runOnly: { type: 'tag', values: tags },
  }), axeTags);
  const violations = result.violations.map((item) => ({ id: item.id, impact: item.impact, nodes: item.nodes.map((node) => node.target) }));
  for (const violation of violations.filter((item) => ['critical', 'serious'].includes(item.impact)))
    failures.push(`${label} [${state}]: ${violation.impact} ${violation.id} (${violation.nodes.length} nodes)`);
  const horizontalOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
  return { state, violations, incomplete: result.incomplete.map((item) => item.id), horizontalOverflow };
};
const viewports = [
  { name: 'desktop', width: 1365, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];
const imageChecked = new Set();
try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    if (server.exitCode !== null) throw new Error(`Preview exited: ${serverError}`);
    try { if ((await fetch(origin)).ok) { ready = true; break; } } catch { /* wait for preview */ }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready, `Preview did not start: ${serverError}`);
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    headless: true, args: ['--no-sandbox'],
  });
  try {
    for (const path of routes) {
      for (const viewport of viewports) {
      const label = `${path} [${viewport.name}]`;
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      try {
        await page.addInitScript(() => {
          window.__quality = { lcp: 0, cls: 0 };
          new PerformanceObserver((list) => { for (const entry of list.getEntries()) window.__quality.lcp = entry.startTime; })
            .observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((list) => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__quality.cls += entry.value; })
            .observe({ type: 'layout-shift', buffered: true });
        });
        const response = await page.goto(`${origin}${path}`, { waitUntil: 'networkidle', timeout: 30000 });
        assert.equal(response?.status(), 200, `${label}: route failed`);
        await page.locator('main').first().waitFor();
        await page.addScriptTag({ content: axeSource });
        const initialState = await scanState(page, label, 'initial');
        const states = [initialState];
        const metrics = await page.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          const paints = performance.getEntriesByType('paint');
          return {
            ttfbMs: Math.round(nav.responseStart),
            domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
            fcpMs: Math.round(paints.find((entry) => entry.name === 'first-contentful-paint')?.startTime || 0),
            lcpMs: Math.round(window.__quality.lcp),
            cls: Number(window.__quality.cls.toFixed(3)),
            resourceCount: performance.getEntriesByType('resource').length,
          };
        });
        const landmarks = await page.locator('main').count();
        const headings = await page.locator('h1').count();
        if (landmarks !== 1 || headings !== 1) failures.push(`${label}: expected one main and one h1 (got ${landmarks}, ${headings})`);
        await page.keyboard.press('Tab');
        await page.waitForTimeout(300); // Let the skip-link focus animation finish.
        const keyboard = await page.evaluate(() => {
          const el = document.activeElement;
          const rect = el?.getBoundingClientRect();
          return { label: el?.textContent?.trim().slice(0, 80), visible: Boolean(rect && rect.width && rect.height && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).opacity !== '0') };
        });
        if (!keyboard.visible) failures.push(`${label}: first keyboard target is not visible`);
        const violations = initialState.violations;
        // Verify every rendered same-origin image, including lazily loaded poster previews.
        const images = await page.locator('img').evaluateAll((nodes) =>
          nodes.map((node) => ({ src: node.currentSrc || node.src, alt: node.getAttribute('alt') })));
        for (const image of images) {
          if (image.alt === null) failures.push(`${label}: image missing alt attribute (${image.src})`);
          if (!image.src.startsWith(origin) || imageChecked.has(image.src)) continue;
          imageChecked.add(image.src);
          const asset = await page.request.get(image.src);
          if (!asset.ok() || !/^image\//i.test(asset.headers()['content-type'] || '')) {
            failures.push(`${label}: image asset unavailable (${asset.status()} ${image.src})`);
          }
        }
        // The site header must never wrap into a second navigation row.
        const responsiveNav = page.locator('.aqr-responsive-nav');
        if (await responsiveNav.count()) {
          const navState = await responsiveNav.evaluate((nav) => {
            const bar = nav.parentElement;
            const brand = bar?.querySelector('a[class*="brand"]');
            const inline = nav.querySelector('.aqr-nav-inline');
            const compact = nav.classList.contains('aqr-nav-compact');
            const barRect = bar?.getBoundingClientRect();
            const brandRect = brand?.getBoundingClientRect();
            const navRect = nav.getBoundingClientRect();
            return { compact, links: inline?.querySelectorAll('a').length ?? 0,
              barHeight: barRect?.height ?? 0, brandCenter: brandRect ? brandRect.top + brandRect.height / 2 : 0,
              navCenter: navRect.top + navRect.height / 2, inlineScroll: inline?.scrollWidth ?? 0,
              available: navRect.width };
          });
          if (Math.abs(navState.brandCenter - navState.navCenter) > 4)
            failures.push(`${label}: header brand and navigation are not on one row`);
          if (!navState.links) failures.push(`${label}: navigation links missing`);
          if (!navState.compact && navState.inlineScroll > navState.available + 2)
            failures.push(`${label}: header links overflow instead of switching to Menu`);
          if (navState.compact) {
            const menuButton = responsiveNav.getByRole('button', { name: /Menu/ });
            if (!(await menuButton.isVisible())) failures.push(`${label}: menu button missing`);
            else {
              await menuButton.click();
              if (!(await responsiveNav.locator('.aqr-nav-menu-panel a').count()))
                failures.push(`${label}: opened menu has no links`);
              if ((await menuButton.getAttribute('aria-expanded')) !== 'true')
                failures.push(`${label}: menu expanded state is not announced`);
              states.push(await scanState(page, label, 'compact-nav-open'));
              await page.keyboard.press('Escape');
              if ((await menuButton.getAttribute('aria-expanded')) !== 'false')
                failures.push(`${label}: Escape did not close menu`);
            }
          }
        }
        // Disclosure content is invisible to an initial axe scan. Exercise native
        // keyboard activation and audit the actual expanded content, then restore it.
        const closedSummaries = [];
        for (const summary of await page.locator('details > summary').all()) {
          if (await summary.evaluate((el) => !el.parentElement.open)) closedSummaries.push(summary);
        }
        const disclosureCount = closedSummaries.length;
        for (const summary of closedSummaries) {
          await summary.focus();
          await page.keyboard.press('Enter');
        }
        if (disclosureCount) {
          if (await page.locator('details:not([open]) > summary').count())
            failures.push(`${label}: keyboard did not open every initially collapsed disclosure`);
          states.push(await scanState(page, label, 'disclosures-expanded'));
          for (const summary of closedSummaries) {
            await summary.focus();
            await page.keyboard.press('Enter');
          }
          if (await page.locator('details:not([open]) > summary').count() !== disclosureCount)
            failures.push(`${label}: keyboard did not restore disclosure state`);
        }
        const horizontalOverflow = await page.evaluate(() =>
          Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
        for (const state of states) {
          if (viewport.name === 'mobile' && state.horizontalOverflow > 4)
            failures.push(`${label} [${state.state}]: horizontal overflow ${state.horizontalOverflow}px`);
        }
        if (viewport.name === 'mobile' && horizontalOverflow > 4) {
          failures.push(`${label}: horizontal overflow ${horizontalOverflow}px`);
        }
        report.routes.push({ path, viewport: viewport.name, metrics, keyboard, violations, imageCount: images.length, horizontalOverflow, incomplete: initialState.incomplete, states });
        console.log(`${label}: axe ${violations.length} violations, images ${images.length}, overflow ${horizontalOverflow}px, FCP ${metrics.fcpMs}ms, CLS ${metrics.cls}`);
      } catch (error) { failures.push(`${label}: ${error.message}`); }
      finally { await page.close(); }
      }
    }
  } finally { await browser.close(); }
} catch (error) {
  failures.push(`Audit infrastructure: ${error.message}`);
  throw error;
} finally {
  try { process.kill(-server.pid); } catch { /* preview already exited */ }
  report.status = failures.length ? 'FAIL' : report.routes.length === routes.length * viewports.length ? 'PASS' : 'INCOMPLETE';
  writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
}
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
else console.log('Accessibility and built-asset regression checks passed. Review timing trends and manual checklist in docs/quality-baseline.md.');
