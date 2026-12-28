import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export function routeFile(route) {
  assert(typeof route === 'string' && (route === '/' || /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(route)), 'Invalid route: ' + route);
  return route === '/' ? 'index.html' : route.slice(1) + '/index.html';
}
export function sitemapRoutes(xml, origin) {
  const routes = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, value]) => {
    const url = new URL(value);
    assert(url.origin === origin && !url.search && !url.hash, 'Invalid sitemap URL: ' + value);
    routeFile(url.pathname);
    return url.pathname;
  });
  assert(routes.includes('/'), 'Missing home route');
  assert.equal(routes.length, new Set(routes).size, 'Duplicate sitemap route');
  return routes;
}
export function sameSet(left, right, label) {
  assert.deepEqual([...left].sort(), [...right].sort(), label);
}
export function inventory(dir) {
  const result = {};
  function visit(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isDirectory()) visit(file);
      else {
        assert(entry.isFile(), 'Unexpected non-file: ' + file);
        result[path.relative(dir, file).split(path.sep).join('/')] = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
      }
    }
  }
  visit(dir);
  return result;
}
export function verifyAstro(baseline, generated, routes) {
  const expected = routes.map(routeFile);
  sameSet(Object.keys(generated).filter(name => name.endsWith('.html')), expected, 'Astro emitted a missing or unexpected HTML file');
  for (const name of expected) {
    assert(baseline[name], 'Missing baseline file: ' + name);
    assert.equal(generated[name], baseline[name], 'Astro HTML differs: ' + name);
  }
}
export function verifyInventory(baseline, candidate) {
  sameSet(Object.keys(baseline), Object.keys(candidate), 'Candidate file inventory changed');
  for (const name of Object.keys(baseline)) assert.equal(candidate[name], baseline[name], 'Candidate bytes differ: ' + name);
}
