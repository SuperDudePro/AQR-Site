// aqrlm.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateAqrLlms } from './aqrlm.mjs';

const ORIGIN = 'https://aqr.example.test';
const ROUTES = [
  { path: '/', title: 'Home | Applied Quantitative Reasoning', description: 'Source overview.' },
  { path: '/posters', title: 'Poster Collections', description: 'Source poster desc.' },
  { path: '/archive/2026', title: '2026 Archive', description: 'Annual archive index.' }
];

function toBytes(str) {
  return new TextEncoder().encode(str);
}

function buildValidLlms() {
  return [
    '# AQR Public Routes',
    '',
    '- [Home](https://aqr.example.test/): Shortened home summary.',
    '- [All classroom posters](https://aqr.example.test/posters)',
    '- [Archive 2026](https://aqr.example.test/archive/2026): Different generated copy.',
    '',
    'Syllabus reference: https://aqr.example.test/syllabus.html'
  ].join('\n');
}

describe('WEB-DISCOVERY-AQR-GEMINI-06 (aqrlm)', () => {
  it('1. verifies exact route identity with transformed titles, optional description, and plain-URL syllabus prose', () => {
    const text = buildValidLlms();
    const bytes = toBytes(text);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      publicLlmsBytes: bytes,
      distLlmsBytes: new Uint8Array(bytes)
    });
    assert.equal(res.ok, true);
    assert.equal(res.status, 'VERIFIED');
    assert.equal(res.counts.syllabusProseLinks, 1);
  });

  it('2. rejects corrupt UTF-8 bytes even when both byte buffers match and legacy llmsText is supplied', () => {
    const corrupt = new Uint8Array([0xff, 0xfe, 0xfd]);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      llmsText: buildValidLlms(),
      publicLlmsBytes: corrupt,
      distLlmsBytes: new Uint8Array(corrupt)
    });
    assert.equal(res.ok, false);
    assert.equal(res.reasonCode, 'INVALID_UTF8_BYTES');
  });

  it('3. rejects numbered extra list entry even if legacy llmsText is omitted', () => {
    const text = `${buildValidLlms()}\n1. [Ghost](https://aqr.example.test/ghost): fake`;
    const bytes = toBytes(text);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      publicLlmsBytes: bytes,
      distLlmsBytes: bytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'UNEXPECTED_LIST_SYNTAX'));
  });

  it('4. rejects externally asserted llmsText mismatching decoded publicLlmsBytes', () => {
    const bytes = toBytes(buildValidLlms());
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      llmsText: '- [Home](https://aqr.example.test/)',
      publicLlmsBytes: bytes,
      distLlmsBytes: bytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'ASSERTED_LLMS_TEXT_MISMATCH'));
  });

  it('5. rejects duplicate route in llms.txt', () => {
    const text = `${buildValidLlms()}\n- [Home](https://aqr.example.test/)`;
    const bytes = toBytes(text);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      publicLlmsBytes: bytes,
      distLlmsBytes: bytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'DUPLICATE_LLMS_URL'));
  });

  it('6. rejects same-count route replacement', () => {
    const text = [
      '- [Home](https://aqr.example.test/)',
      '- [All classroom posters](https://aqr.example.test/posters)',
      '- [Other](https://aqr.example.test/archive/2025)'
    ].join('\n');
    const bytes = toBytes(text);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      publicLlmsBytes: bytes,
      distLlmsBytes: bytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'SAME_COUNT_SUBSTITUTION'));
  });

  it('7. rejects wrong host and non-root trailing slash', () => {
    const text = [
      '- [Home](https://other.example.test/)',
      '- [All classroom posters](https://aqr.example.test/posters/)',
      '- [Archive](https://aqr.example.test/archive/2026)'
    ].join('\n');
    const bytes = toBytes(text);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      publicLlmsBytes: bytes,
      distLlmsBytes: bytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'WRONG_ORIGIN'));
    assert.ok(res.diagnostics.some((d) => d.code === 'TRAILING_SLASH_MISMATCH'));
  });

  it('8. rejects routeRegistry missing explicit root "/"', () => {
    const noRoot = ROUTES.slice(1);
    const text = [
      '- [All classroom posters](https://aqr.example.test/posters)',
      '- [Archive](https://aqr.example.test/archive/2026)'
    ].join('\n');
    const bytes = toBytes(text);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: noRoot,
      publicLlmsBytes: bytes,
      distLlmsBytes: bytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'MISSING_ROOT_ROUTE'));
  });

  it('9. rejects public/llms.txt vs dist/llms.txt byte mismatch', () => {
    const text = buildValidLlms();
    const pubBytes = toBytes(text);
    const distBytes = toBytes(`${text}\n`);
    const res = validateAqrLlms({
      siteOrigin: ORIGIN,
      publicRoutes: ROUTES,
      publicLlmsBytes: pubBytes,
      distLlmsBytes: distBytes
    });
    assert.equal(res.ok, false);
    assert.ok(res.diagnostics.some((d) => d.code === 'PUBLIC_DIST_LLMS_BYTE_MISMATCH'));
  });
});


it('coordinator regression: rejects tab-delimited or disguised extra route entries', () => {
  for (const extra of ['-\t[Ghost](https://aqr.example.test/ghost)', 'See [Ghost](https://aqr.example.test/ghost)']) {
    const bytes = toBytes(buildValidLlms() + '\n' + extra);
    assert.equal(validateAqrLlms({siteOrigin: ORIGIN, publicRoutes: ROUTES, publicLlmsBytes: bytes, distLlmsBytes: bytes}).ok, false);
  }
});
