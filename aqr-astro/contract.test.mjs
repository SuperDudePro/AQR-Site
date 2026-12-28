import test from 'node:test';
import assert from 'node:assert/strict';
import { routeFile, sitemapRoutes, verifyAstro, verifyInventory } from './contract.mjs';
test('safe nested route mapping', () => {
  assert.equal(routeFile('/'), 'index.html');
  assert.equal(routeFile('/vocabulary/quarter-1'), 'vocabulary/quarter-1/index.html');
  for (const bad of ['/../x', '/a//b', '/a?x', '/a/', 'x', '/%2e%2e']) assert.throws(() => routeFile(bad));
});
test('canonical sitemap, no duplicate or foreign routes', () => {
  const host = 'https://example.com';
  assert.deepEqual(sitemapRoutes('<loc>'+host+'/</loc><loc>'+host+'/a</loc>', host), ['/', '/a']);
  assert.throws(() => sitemapRoutes('<loc>'+host+'/</loc><loc>'+host+'/</loc>', host));
  assert.throws(() => sitemapRoutes('<loc>https://other.com/</loc>', host));
});
test('reject missing, extra or changed Astro HTML', () => {
  const base = {'index.html':'a','x/index.html':'b','asset.js':'c'};
  const generated = {'index.html':'a','x/index.html':'b'};
  verifyAstro(base, generated, ['/','/x']);
  assert.throws(() => verifyAstro(base, {'index.html':'a'}, ['/','/x']));
  assert.throws(() => verifyAstro(base, {...generated,'extra.html':'d'}, ['/','/x']));
  assert.throws(() => verifyAstro(base, {...generated,'index.html':'different'}, ['/','/x']));
  verifyInventory(base, {...base});
  assert.throws(() => verifyInventory(base, {...base,'asset.js':'different'}));
  assert.throws(() => verifyInventory(base, generated));
});
