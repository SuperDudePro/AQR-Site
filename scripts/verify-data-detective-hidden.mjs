import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
const read = path => readFileSync(path, 'utf8');

assert.ok(!existsSync('dist/data-detective'), 'Retired lab route was built');
for (const file of ['dist/sitemap.xml', 'dist/llms.txt']) {
  assert.doesNotMatch(read(file), /\/data-detective\b/i, `${file}: retired route discovered`);
}
for (const file of walk('dist').filter(file => file.endsWith('.html'))) {
  assert.doesNotMatch(read(file), /href=["'][^"']*\/data-detective(?:[/?#"']|$)|Data Detective Lab|The incomplete tracking log/i, `${file}: retired lab is discoverable`);
}
for (const file of walk('dist/assets').filter(file => /\.(js|css)$/.test(file))) {
  assert.doesNotMatch(read(file), /The incomplete tracking log|Your detective report|dd-shell/, `${file}: unpublished lab shipped to browser`);
}
const config = JSON.parse(read('vercel.json'));
for (const route of ['/data-detective', '/data-detective/']) {
  const fallback = config.routes.find(rule => rule.src && rule.dest && new RegExp(rule.src).test(route));
  assert.equal(fallback?.status, 404, `${route}: old public URL not configured to return 404`);
}
console.log('Data Detective Lab is unpublished: no route, no index entry, no public link, no browser module; 404 fallback configured.');
