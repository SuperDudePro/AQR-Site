// Candidate visual shell only. Do not serve as the production site by itself.
// Geometry and typography: LifeEducationOrg@9b131ac; shared nav/focus conventions:
// Blog-Site@56602f6. AQR blue is intentionally retained.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const nav = Object.freeze([
  ['/', 'Home'], ['/why-aqr', 'Why AQR'], ['/why-ai', 'Why AI?'],
  ['/course-overview', 'Course Overview'], ['/student-guide', 'Student Guide'],
  ['/vocabulary', 'Vocabulary'], ['/classroom-posters', 'Posters'],
  ['/resources', 'Resources'], ['/grade-tracker', 'Grade Tracker'], ['/contact', 'Contact'],
]);
const normal = (p) => p.replace(/\/+$/, '') || '/';
export function navState(path, href) {
  const a = normal(path), b = normal(href);
  if (a === b) return 'page';
  if (b !== '/' && a.startsWith(b + '/')) return 'location';
  if (b === '/course-overview' && /^\/quarter-[1-4]$/.test(a)) return 'location';
  if (b === '/resources' && a === '/data-detective') return 'location';
  return '';
}
function navLinks(path) {
  return nav.map(([href,label]) => {
    const current=navState(path,href);
    return '<a class="site-nav-link'+(current?' site-nav-link-active':'')+'" href="'+esc(href)+'"'+(current?' aria-current="'+current+'"':'')+'>'+esc(label)+'</a>';
  }).join('\n');
}
export function renderShell({ path='/', mainHtml, title, description='', preview=true, styles='/migration-preview/shell.css' }) {
  if (typeof mainHtml !== 'string' || !title) throw new Error('Content and document title required');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
${preview?'<meta name="robots" content="noindex,nofollow">':''}
<link rel="canonical" href="https://appliedquantitativereasoning.com${esc(normal(path))}">
<link rel="stylesheet" href="${esc(styles)}"></head>
<body><div class="page"><a class="skip-link" href="#main-content">Skip to main content</a><div class="shell">
<header class="header"><a href="/" aria-label="Applied Quantitative Reasoning home"><div class="brand">Applied Quantitative Reasoning</div></a></header>
<nav class="site-nav" aria-label="Primary navigation">
<div class="site-nav-inner">${navLinks(path)}</div>
<details class="site-nav-mobile"><summary>Explore site <span aria-hidden="true">+</span></summary><div class="site-nav-mobile-links">${navLinks(path)}</div></details>
</nav>
<main id="main-content" tabindex="-1">${mainHtml}</main>
<footer class="footer"><div class="footer-inner"><p>© 2026 Applied Quantitative Reasoning · <strong>Vista PEAK Prep</strong></p><nav class="footer-links" aria-label="Footer navigation"><a href="/resources">Resources</a><a href="/contact">Contact</a></nav></div></footer>
</div></div></body></html>`;
}
