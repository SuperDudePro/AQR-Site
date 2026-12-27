// aqrlm.mjs
// WEB-DISCOVERY-AQR-GEMINI-06
// Dependency-free ESM pure validator for AQR publicRoutes vs generated llms.txt
// and byte-exact public/llms.txt vs dist/llms.txt parity.
// - Derives llms text directly from publicLlmsBytes via fatal UTF-8 TextDecoder.
// - Verifies exact route identity only (no title/description/poster-label equality).
// - Supports optional `: description` on list entries.
// - Rejects any unexpected list syntax (numbered, alternate bullets, indentation).
// - Recognizes plain-URL syllabus.html prose references without requiring markdown link syntax.

const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true });

function bytesEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false;
  if (a.byteLength !== b.byteLength) return false;
  for (let i = 0; i < a.byteLength; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function isPlainObject(v) {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function normalizeOrigin(siteOrigin) {
  if (typeof siteOrigin !== 'string' || !siteOrigin.trim()) return null;
  let parsed;
  try {
    parsed = new URL(siteOrigin.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  if (parsed.search || parsed.hash) return null;
  const pathname = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
  return `${parsed.protocol}//${parsed.host}${pathname}`;
}

function exactExpectedUrl(origin, routePath) {
  if (typeof routePath !== 'string' || !routePath.startsWith('/')) return null;
  if (routePath === '/') return `${origin}/`;
  return `${origin}${routePath}`;
}

const LIST_LINE_RE = /^- \[([^\]]+)\]\(([^)\s]+)\)(?:: (.*))?$/;
const UNEXPECTED_LIST_SYNTAX_RE = /^(?:[ \t]+[-*+]|\s*\d+[.)]\s+|[*+]\s+|-[\t]+|-$)/;
const SYLLABUS_PLAIN_URL_RE = /\bsyllabus\.html\b/i;

function parseLlmsMarkdown(text, origin) {
  const errors = [];
  const entries = [];
  const syllabusLinks = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (UNEXPECTED_LIST_SYNTAX_RE.test(line)) {
      errors.push({
        code: 'UNEXPECTED_LIST_SYNTAX',
        line: lineNo,
        detail: `Unexpected list syntax at line ${lineNo}: "${line}"`
      });
      continue;
    }

    if (line.startsWith('- ')) {
      const m = LIST_LINE_RE.exec(line);
      if (!m) {
        errors.push({
          code: 'MALFORMED_LLMS_LIST_ENTRY',
          line: lineNo,
          detail: `Expected "- [label](absolute URL)" with optional ": description"`
        });
        continue;
      }
      const [, label, rawUrl, description] = m;
      let parsedUrl;
      try {
        parsedUrl = new URL(rawUrl);
      } catch {
        errors.push({
          code: 'INVALID_LLMS_URL',
          line: lineNo,
          detail: `Unparseable URL "${rawUrl}"`
        });
        continue;
      }
      if (parsedUrl.hash || parsedUrl.search) {
        errors.push({
          code: 'NON_CANONICAL_LLMS_URL',
          line: lineNo,
          detail: `URL must not contain query/hash: "${rawUrl}"`
        });
        continue;
      }
      const actualOrigin = `${parsedUrl.protocol}//${parsedUrl.host}`;
      const actualPath = parsedUrl.pathname || '/';
      if (actualOrigin !== origin) {
        errors.push({
          code: 'WRONG_ORIGIN',
          line: lineNo,
          url: rawUrl,
          detail: `Expected origin "${origin}", got "${actualOrigin}"`
        });
      }
      if (actualPath !== '/' && actualPath.endsWith('/')) {
        errors.push({
          code: 'TRAILING_SLASH_MISMATCH',
          line: lineNo,
          url: rawUrl,
          detail: `Non-root route has unexpected trailing slash: "${rawUrl}"`
        });
      }
      entries.push({
        line: lineNo,
        label: label.trim(),
        url: rawUrl,
        path: actualPath,
        origin: actualOrigin,
        description: description === undefined ? null : description.trim()
      });
      continue;
    }

    if (/\[[^\]]+\]\(/.test(line)) {
      errors.push({ code: 'UNEXPECTED_MARKDOWN_LINK', line: lineNo, detail: 'Markdown links must be canonical list entries' });
    }
    if (SYLLABUS_PLAIN_URL_RE.test(trimmed)) {
      syllabusLinks.push({ line: lineNo, text: trimmed });
    }
  }

  return { entries, syllabusLinks, errors };
}

export function validateAqrLlms({
  siteOrigin,
  publicRoutes,
  llmsText,
  publicLlmsBytes,
  distLlmsBytes,
  allowSyllabusProse = true
} = {}) {
  const diagnostics = [];
  const origin = normalizeOrigin(siteOrigin);
  if (!origin) {
    return {
      ok: false,
      status: 'FAIL_CLOSED',
      reasonCode: 'INVALID_SITE_ORIGIN',
      diagnostics: [{ code: 'INVALID_SITE_ORIGIN', detail: 'siteOrigin must be a valid http(s) origin' }],
      counts: { expected: 0, actual: 0, unique: 0, syllabusProseLinks: 0 }
    };
  }

  if (!Array.isArray(publicRoutes) || publicRoutes.length === 0) {
    return {
      ok: false,
      status: 'FAIL_CLOSED',
      reasonCode: 'EMPTY_PUBLIC_ROUTES',
      diagnostics: [{ code: 'EMPTY_PUBLIC_ROUTES', detail: 'publicRoutes must be a non-empty array' }],
      counts: { expected: 0, actual: 0, unique: 0, syllabusProseLinks: 0 }
    };
  }

  if (!(publicLlmsBytes instanceof Uint8Array) || !(distLlmsBytes instanceof Uint8Array)) {
    return {
      ok: false,
      status: 'FAIL_CLOSED',
      reasonCode: 'MISSING_LLMS_BYTES',
      diagnostics: [{ code: 'MISSING_LLMS_BYTES', detail: 'publicLlmsBytes and distLlmsBytes must be Uint8Array instances' }],
      counts: { expected: publicRoutes.length, actual: 0, unique: 0, syllabusProseLinks: 0 }
    };
  }

  if (!bytesEqual(publicLlmsBytes, distLlmsBytes)) {
    diagnostics.push({
      code: 'PUBLIC_DIST_LLMS_BYTE_MISMATCH',
      detail: `public/llms.txt (${publicLlmsBytes.byteLength}B) !== dist/llms.txt (${distLlmsBytes.byteLength}B)`
    });
  }

  let decodedText;
  try {
    decodedText = UTF8_DECODER.decode(publicLlmsBytes);
  } catch {
    return {
      ok: false,
      status: 'FAIL_CLOSED',
      reasonCode: 'INVALID_UTF8_BYTES',
      diagnostics: [
        ...diagnostics,
        { code: 'INVALID_UTF8_BYTES', detail: 'publicLlmsBytes is not valid UTF-8' }
      ],
      counts: { expected: publicRoutes.length, actual: 0, unique: 0, syllabusProseLinks: 0 }
    };
  }

  if (typeof llmsText === 'string' && llmsText !== decodedText) {
    diagnostics.push({
      code: 'ASSERTED_LLMS_TEXT_MISMATCH',
      detail: 'Externally supplied llmsText does not match decoded publicLlmsBytes'
    });
  }

  if (!decodedText.trim()) {
    diagnostics.push({ code: 'EMPTY_LLMS_BYTES', detail: 'Decoded public/llms.txt is empty' });
  }

  const expectedByPath = new Map();
  let hasRoot = false;
  for (let i = 0; i < publicRoutes.length; i++) {
    const r = publicRoutes[i];
    if (!isPlainObject(r) || !isNonEmptyString(r.path)) {
      diagnostics.push({ code: 'INVALID_REGISTRY_ROUTE', index: i, detail: 'Route requires path' });
      continue;
    }
    const expectedUrl = exactExpectedUrl(origin, r.path);
    if (!expectedUrl) {
      diagnostics.push({ code: 'INVALID_REGISTRY_PATH', index: i, path: r.path, detail: 'Route path must start with /' });
      continue;
    }
    if (r.path === '/') hasRoot = true;
    if (expectedByPath.has(r.path)) {
      diagnostics.push({ code: 'DUPLICATE_REGISTRY_PATH', path: r.path, detail: `Duplicate path in routeRegistry: ${r.path}` });
      continue;
    }
    expectedByPath.set(r.path, { path: r.path, url: expectedUrl });
  }

  if (!hasRoot) {
    diagnostics.push({ code: 'MISSING_ROOT_ROUTE', detail: 'routeRegistry must explicitly include root route "/"' });
  }

  const parsed = parseLlmsMarkdown(decodedText, origin);
  diagnostics.push(...parsed.errors);

  if (!allowSyllabusProse && parsed.syllabusLinks.length > 0) {
    diagnostics.push({ code: 'DISALLOWED_SYLLABUS_PROSE', detail: 'syllabus.html prose reference not permitted' });
  }

  const seenUrls = new Map();
  const seenPaths = new Map();
  for (const entry of parsed.entries) {
    if (entry.path.endsWith('/syllabus.html') || entry.path === '/syllabus.html') {
      diagnostics.push({
        code: 'SYLLABUS_IN_LIST_ROUTES',
        line: entry.line,
        url: entry.url,
        detail: 'syllabus.html must remain a prose resource reference, not a list route'
      });
    }

    if (seenUrls.has(entry.url)) {
      diagnostics.push({
        code: 'DUPLICATE_LLMS_URL',
        line: entry.line,
        url: entry.url,
        detail: `Duplicate URL in llms.txt (first at line ${seenUrls.get(entry.url)})`
      });
    } else {
      seenUrls.set(entry.url, entry.line);
    }

    if (seenPaths.has(entry.path)) {
      diagnostics.push({
        code: 'DUPLICATE_LLMS_PATH',
        line: entry.line,
        path: entry.path,
        detail: `Duplicate path in llms.txt (first at line ${seenPaths.get(entry.path)})`
      });
    } else {
      seenPaths.set(entry.path, entry.line);
    }

    const expected = expectedByPath.get(entry.path);
    if (!expected) {
      diagnostics.push({
        code: 'UNEXPECTED_LLMS_ROUTE',
        line: entry.line,
        path: entry.path,
        url: entry.url,
        detail: `llms.txt route "${entry.path}" is not in routeRegistry`
      });
      continue;
    }

    if (entry.url !== expected.url) {
      diagnostics.push({
        code: 'URL_MISMATCH',
        line: entry.line,
        expectedUrl: expected.url,
        actualUrl: entry.url,
        detail: `Expected "${expected.url}", got "${entry.url}"`
      });
    }
  }

  for (const [routePath, expected] of expectedByPath.entries()) {
    if (!seenPaths.has(routePath)) {
      diagnostics.push({
        code: 'MISSING_LLMS_ROUTE',
        path: routePath,
        expectedUrl: expected.url,
        detail: `routeRegistry route "${routePath}" missing from llms.txt`
      });
    }
  }

  const expectedUrlsSorted = [...expectedByPath.values()].map((r) => r.url).sort();
  const actualUrlsSorted = parsed.entries.map((e) => e.url).sort();
  if (
    expectedUrlsSorted.length === actualUrlsSorted.length &&
    JSON.stringify(expectedUrlsSorted) !== JSON.stringify(actualUrlsSorted)
  ) {
    diagnostics.push({
      code: 'SAME_COUNT_SUBSTITUTION',
      detail: 'llms.txt entry count matches routeRegistry, but route URLs were substituted'
    });
  }

  diagnostics.sort((a, b) =>
    `${a.code}:${a.path || ''}:${a.line || 0}:${a.detail}`.localeCompare(
      `${b.code}:${b.path || ''}:${b.line || 0}:${b.detail}`
    )
  );

  const ok = diagnostics.length === 0;
  return {
    ok,
    status: ok ? 'VERIFIED' : 'FAIL_CLOSED',
    reasonCode: ok ? 'OK' : diagnostics[0].code,
    diagnostics,
    counts: {
      expected: expectedByPath.size,
      actual: parsed.entries.length,
      unique: seenUrls.size,
      syllabusProseLinks: parsed.syllabusLinks.length
    }
  };
}
