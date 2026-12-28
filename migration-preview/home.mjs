import { renderShell } from './shell.mjs';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// Existing home-page wording and links; tool cards surface existing resources only.
// The prototype is not a complete page migration; all 30 routes remain on original site.
const cards = [
  ['Grade Tracker','Download a free grade tracker spreadsheet, watch the tutorial, and model what-if scores.','/grade-tracker','Open grade tracker'],
  ['Vocabulary Arcade','Practice the course vocabulary with deterministic answers and shuffled question styles.','/vocabulary/arcade','Play the arcade'],
  ['Data Detective Lab','Investigate fictional datasets: missing versus zero, misleading axes, outliers, and fair percentage comparisons.','/data-detective','Open the lab'],
];
const previews = [
  ['What Is AQR?','A plain-language explanation of AQR math, what students do in the class, and why quantitative reasoning is a serious fourth-year pathway.','/why-aqr','Learn what AQR math is'],
  ['Course Overview','A clear view of prerequisites, course positioning, quarter focus, mini-themes, and how the year fits together.','/course-overview','Open Course Overview'],
  ['Classroom Posters','Poster designs for classroom thinking moves, data skepticism, decision-making, AI use, and visible progress and follow-through.','/classroom-posters','Open Posters'],
];
const renderCards = (items) => items.map(([title,body,href,cta]) => `<article class="card"><h3>${title}</h3><p>${body}</p><a class="text-link" href="${href}">${cta}</a></article>`).join('');
const mainHtml = `<div class="content">
<section class="hero" aria-labelledby="aqr-home-title">
<div class="hero-copy"><p class="eyebrow">Vista PEAK Prep · 2026–27</p><h1 id="aqr-home-title">Serious fourth-year math for real decisions.</h1>
<p class="lead">Applied Quantitative Reasoning (AQR) is a modern fourth-year high school math option built around real decisions, real data, real tools, and real communication.</p>
<div class="actions"><a class="button primary" href="/why-aqr">What Is AQR?</a><a class="button" href="/course-overview">Course Overview</a></div></div>
<div class="hero-image"><img src="/AQR_How_It_Works_Banner-1024.webp" alt="Illustrated banner showing the AQR course overview" width="1024" height="434"></div></section>
<section class="section" aria-labelledby="tools-heading"><h2 id="tools-heading">Tools and resources</h2><div class="cards">${renderCards(cards)}</div><div class="actions"><a class="button" href="/resources">Find AQR Resources</a></div></section>
<section class="section" aria-labelledby="course-heading"><h2 id="course-heading">Explore the course</h2><div class="cards">${renderCards(previews)}</div></section>
<section class="section" aria-labelledby="why-heading"><h2 id="why-heading">A real pathway in modern mathematics.</h2><p class="lead">Applied Quantitative Reasoning belongs to the broader world of quantitative reasoning: data, modeling, evidence, uncertainty, decision-making, and practical application.</p><blockquote class="quote">“AQR is for students who want mathematics to do something.”</blockquote><a class="button" href="/why-aqr">Learn what AQR math is</a></section>
<section class="section" aria-labelledby="contact-heading"><h2 id="contact-heading">Questions or comments?</h2><a class="button" href="/contact">Contact AQR</a></section></div>`;
export const previewHtml = renderShell({ title:'Applied Quantitative Reasoning (AQR) | Fourth-Year High School Math', description:'Applied Quantitative Reasoning (AQR) at Vista PEAK Prep is a fourth-year high school math course built around real decisions, data, modeling, evidence, tools, and communication.', mainHtml });
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(process.argv[2] || 'preview.html', previewHtml);
}
