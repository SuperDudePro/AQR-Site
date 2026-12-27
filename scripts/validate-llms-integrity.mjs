import { readFileSync } from 'node:fs';
import { publicRoutes, SITE_ORIGIN } from '../src/routeRegistry.ts';
import { validateAqrLlms } from './aqrlm.mjs';

const result = validateAqrLlms({
  siteOrigin: SITE_ORIGIN,
  publicRoutes,
  publicLlmsBytes: readFileSync('public/llms.txt'),
  distLlmsBytes: readFileSync('dist/llms.txt'),
});
if (!result.ok) {
  for (const diagnostic of result.diagnostics) console.error(diagnostic.code, diagnostic.detail);
  process.exitCode = 1;
} else console.log(`LLM index verified: ${result.counts.actual} registry routes and byte-exact public/dist parity.`);
