import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { routeFile, sitemapRoutes, sameSet, inventory, verifyAstro, verifyInventory } from './contract.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const work = path.join(here, '.work');
const dist = path.join(root, 'dist');
const backup = path.join(work, 'baseline');
const stage = path.join(work, 'candidate');
const template = path.join(work, 'template.html');
const env = { ...process.env, NODE_ENV: 'production', TSX_TSCONFIG_PATH: './tsconfig.app.json' };
const run = (bin, args, cwd = root, more = {}) => execFileSync(bin, args, { cwd, stdio: 'inherit', env: { ...env, ...more } });
assert(!fs.existsSync(backup), 'Interrupted release: recover .work/baseline before retrying');
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(path.join(work, 'empty-public'), { recursive: true });
run('npm', ['run', 'build'], root, { AQR_ASTRO_TEMPLATE: template });
assert(fs.existsSync(template), 'Original Vite template was not captured');
assert(fs.readFileSync(template, 'utf8').includes('Applied Quantitative Reasoning loading state'), 'Expected untouched Vite root');
const baseline = inventory(dist);
const origin = 'https://appliedquantitativereasoning.com';
const routes = sitemapRoutes(fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), origin);
const registry = JSON.parse(execFileSync(process.execPath, ['--import', 'tsx', 'aqr-astro/route-worker.mjs', 'list'], { cwd: root, env, encoding: 'utf8' }));
sameSet(routes, registry, 'Route registry and sitemap disagree');
fs.writeFileSync(path.join(work, 'plan.json'), JSON.stringify(routes));
run(path.join(here, 'node_modules/.bin/astro'), ['build'], here);
const astro = path.join(work, 'astro');
verifyInventory(baseline, inventory(dist));
verifyAstro(baseline, inventory(astro), routes);
fs.cpSync(dist, stage, { recursive: true, force: false, errorOnExist: true });
for (const route of routes) {
  const file = routeFile(route);
  fs.copyFileSync(path.join(astro, file), path.join(stage, file));
}
verifyInventory(baseline, inventory(stage));
fs.renameSync(dist, backup);
try {
  fs.renameSync(stage, dist);
  for (const script of ['validate:site', 'validate:discovery', 'validate:llms-integrity']) run('npm', ['run', script]);
  verifyInventory(baseline, inventory(dist));
} catch (error) {
  if (fs.existsSync(dist)) fs.renameSync(dist, stage);
  fs.renameSync(backup, dist);
  throw error;
}
fs.rmSync(backup, { recursive: true });
fs.writeFileSync(path.join(work, 'parity.json'), JSON.stringify({ routes: routes.length, files: Object.keys(baseline).length, baseline, candidate: inventory(dist) }, null, 2));
console.log('ASTRO_PARITY_PASS: ' + routes.length + ' routes, ' + Object.keys(baseline).length + ' files, every delivered byte unchanged.');
