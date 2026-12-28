// Run in the original site's Node/tsx/CSS-loader environment, not Astro's Vite transform.
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
register('./scripts/prerender-css-loader.mjs', pathToFileURL(process.cwd() + '/'));
const { publicRoutes } = await import('../src/routeRegistry.ts');
const { renderRoute } = await import('../scripts/render-static-route.mjs');
const [mode, route, template] = process.argv.slice(2);
if (mode === 'list') process.stdout.write(JSON.stringify(publicRoutes.map(({ path }) => path)));
else if (mode === 'render') {
  const match = publicRoutes.find(item => item.path === route);
  if (!match || !template) throw new Error('Unknown static route: ' + route);
  process.stdout.write(renderRoute(match, readFileSync(template, 'utf8')));
} else throw new Error('Unknown route worker mode');
