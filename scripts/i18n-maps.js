/**
 * Single source of truth for build scripts: reads the language list and the
 * localized path maps straight from the Angular TypeScript files, so scripts
 * never drift from what the app actually routes.
 *
 * Also exports URL helpers for non-Latin paths (Cyrillic, Arabic):
 * - encodePath(): percent-encodes each segment (what browsers send, what
 *   sitemaps/Location headers need, because HTTP is ASCII-only).
 * - isAscii(): true when a path needs no encoding.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const i18nDir = path.join(root, 'src', 'app', 'i18n');

function readObjectLiteral(file, constName) {
  const src = fs.readFileSync(path.join(i18nDir, file), 'utf8');
  const start = src.indexOf(`const ${constName}`);
  if (start < 0) throw new Error(`${constName} not found in ${file}`);
  const eq = src.indexOf('=', start);
  const open = src.slice(eq).search(/[[{]/) + eq;
  const openCh = src[open];
  const closeCh = openCh === '{' ? '}' : ']';
  let depth = 0;
  let inStr = null;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      continue;
    }
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) {
        // eslint-disable-next-line no-new-func
        return new Function(`return (${src.slice(open, i + 1)})`)();
      }
    }
  }
  throw new Error(`Unbalanced literal for ${constName} in ${file}`);
}

const LANGS = readObjectLiteral('language.constants.ts', 'AVAILABLE_LANGS');
const RTL_LANGS = readObjectLiteral('language.constants.ts', 'RTL_LANGS');
const HTML_LANG = readObjectLiteral('language.constants.ts', 'HTML_LANG');
/** BCP 47 tag for hreflang / html lang (zh-hk → zh-HK). */
const htmlLangFor = (lang) => HTML_LANG[lang] || lang;
const ROUTE_MAP = readObjectLiteral('route-map.ts', 'ROUTE_MAP');
const LEGACY_SEGMENTS_BY_LANG = readObjectLiteral('route-map.ts', 'LEGACY_SEGMENTS_BY_LANG');
const TOUR_SLUG_MAP = readObjectLiteral('tour-slug-map.ts', 'TOUR_SLUG_MAP');
const LEGACY_TOUR_SLUGS_BY_LANG = readObjectLiteral('tour-slug-map.ts', 'LEGACY_TOUR_SLUGS_BY_LANG');
const GUIDE_SLUG_MAP = readObjectLiteral('guide-slug-map.ts', 'GUIDE_SLUG_MAP');
const GUIDE_APPROVED = readObjectLiteral('guide-slug-map.ts', 'GUIDE_APPROVED');
const LEGACY_GUIDE_SLUGS_BY_LANG = readObjectLiteral('guide-slug-map.ts', 'LEGACY_GUIDE_SLUGS_BY_LANG');

// Flat views (any language), mirroring the derived constants in the TS files.
const LEGACY_SEGMENTS = {};
for (const byRoute of Object.values(LEGACY_SEGMENTS_BY_LANG)) {
  for (const [routeId, segs] of Object.entries(byRoute)) {
    LEGACY_SEGMENTS[routeId] = [...(LEGACY_SEGMENTS[routeId] || []), ...segs];
  }
}
const LEGACY_LOCALIZED_SLUGS = Object.assign({}, ...Object.values(LEGACY_TOUR_SLUGS_BY_LANG));
const LEGACY_GUIDE_SLUGS = Object.assign({}, ...Object.values(LEGACY_GUIDE_SLUGS_BY_LANG));

function isAscii(s) {
  return /^[\x00-\x7F]*$/.test(String(s));
}

/** Percent-encode every path segment; keeps `/`, `:params` and `*` intact. */
function encodePath(p) {
  const str = String(p);
  const q = str.indexOf('?');
  if (q >= 0) return encodePath(str.slice(0, q)) + str.slice(q);
  return str
    .split('/')
    .map((seg) => (seg.startsWith(':') || isAscii(seg) ? seg : encodeURIComponent(seg.normalize('NFC'))))
    .join('/');
}

module.exports = {
  LANGS,
  RTL_LANGS,
  HTML_LANG,
  htmlLangFor,
  ROUTE_MAP,
  LEGACY_SEGMENTS,
  LEGACY_SEGMENTS_BY_LANG,
  TOUR_SLUG_MAP,
  LEGACY_LOCALIZED_SLUGS,
  LEGACY_TOUR_SLUGS_BY_LANG,
  GUIDE_SLUG_MAP,
  GUIDE_APPROVED,
  LEGACY_GUIDE_SLUGS,
  LEGACY_GUIDE_SLUGS_BY_LANG,
  isAscii,
  encodePath,
};
