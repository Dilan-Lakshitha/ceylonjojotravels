/**
 * Angular SSR builds emit index.csr.html (empty app shell) when using
 * RenderMode.Client for unmatched routes. Vercel SPA fallback needs index.html.
 *
 * Prefer keeping a CSR fallback at the site root without overwriting any
 * prerendered route folders (e.g. browser/en/index.html).
 */
const fs = require('node:fs');
const path = require('node:path');

const browserDir = path.join(__dirname, '..', 'dist', 'Travelwebsite', 'browser');
const csrIndex = path.join(browserDir, 'index.csr.html');
const spaIndex = path.join(browserDir, 'index.html');

if (!fs.existsSync(csrIndex)) {
  console.warn('[vercel-spa-index] Skipping: index.csr.html not found at', csrIndex);
  process.exit(0);
}

fs.copyFileSync(csrIndex, spaIndex);
console.log('[vercel-spa-index] Copied index.csr.html → index.html (SPA fallback)');

/**
 * Non-Latin URLs (Russian Cyrillic, Arabic): browsers and Googlebot request
 * them percent-encoded (/ru/%D1%82%D1%83%D1%80%D1%8B/…). Make every
 * prerendered page exist under BOTH the readable folder name and the
 * percent-encoded one, so the static file is found whichever form the CDN
 * looks up — otherwise the request would fall through to the empty SPA shell.
 */
function mirrorUnicodePages(dir) {
  const pages = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'index.html') pages.push(path.relative(dir, full));
    }
  };
  walk(dir);
  const isAscii = (s) => /^[\x00-\x7F]*$/.test(s);
  const safeDecode = (s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  };
  let made = 0;
  for (const rel of pages) {
    const segs = rel.split(path.sep);
    const raw = segs.map((s) => safeDecode(s).normalize('NFC'));
    const enc = raw.map((s) => (isAscii(s) ? s : encodeURIComponent(s)));
    for (const variant of [raw, enc]) {
      const target = path.join(dir, ...variant);
      if (fs.existsSync(target)) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(dir, rel), target);
      made++;
    }
  }
  const nonAscii = pages.filter((p) => !isAscii(safeDecode(p))).length;
  console.log(
    `[vercel-spa-index] Non-Latin pages: ${nonAscii} prerendered, ${made} mirror copies written (readable + %-encoded)`,
  );
}
mirrorUnicodePages(browserDir);

// Sanity check: prerendered English home should exist after build.
const enIndex = path.join(browserDir, 'en', 'index.html');
if (fs.existsSync(enIndex)) {
  const html = fs.readFileSync(enIndex, 'utf8');
  const hasContent =
    html.includes('CEYLON JOJO') ||
    html.includes('Sigiriya') ||
    html.includes('carousel') ||
    html.includes('site-header');
  console.log(
    hasContent
      ? '[vercel-spa-index] OK: prerendered /en/index.html contains page content'
      : '[vercel-spa-index] WARN: /en/index.html exists but looks like an empty shell',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered dist/.../browser/en/index.html');
}

const guidesIndex = path.join(browserDir, 'en', 'travel-guides', 'index.html');
if (fs.existsSync(guidesIndex)) {
  const html = fs.readFileSync(guidesIndex, 'utf8');
  const hasGuides =
    html.includes('Travel Guides') ||
    html.includes('chauffeur') ||
    html.includes('Danula') ||
    html.includes('guides-page');
  console.log(
    hasGuides
      ? '[vercel-spa-index] OK: prerendered /en/travel-guides/index.html contains page content'
      : '[vercel-spa-index] WARN: /en/travel-guides/index.html exists but looks thin',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /en/travel-guides/index.html');
}

const aboutIndex = path.join(browserDir, 'en', 'about-us', 'index.html');
if (fs.existsSync(aboutIndex)) {
  const html = fs.readFileSync(aboutIndex, 'utf8');
  const hasAbout =
    html.includes('rel="canonical"') &&
    html.includes('/en/about-us') &&
    !html.includes('Sri Lanka Tours 2026 | Private Driver');
  console.log(
    hasAbout
      ? '[vercel-spa-index] OK: prerendered /en/about-us has self-canonical + page title'
      : '[vercel-spa-index] WARN: /en/about-us HTML missing canonical/page title',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /en/about-us/index.html');
}

const toursEn = path.join(browserDir, 'en', 'tours', 'index.html');
if (fs.existsSync(toursEn)) {
  const html = fs.readFileSync(toursEn, 'utf8');
  const ok =
    html.includes('rel="canonical"') &&
    html.includes('/en/tours') &&
    !html.includes('Sri Lanka Tours 2026 | Private Driver');
  console.log(
    ok
      ? '[vercel-spa-index] OK: prerendered /en/tours has self-canonical + page title'
      : '[vercel-spa-index] WARN: /en/tours HTML missing canonical/page title',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /en/tours/index.html');
}

const toursDe = path.join(browserDir, 'de', 'touren', 'index.html');
if (fs.existsSync(toursDe)) {
  const html = fs.readFileSync(toursDe, 'utf8');
  const ok =
    html.includes('rel="canonical"') &&
    html.includes('/de/touren') &&
    !html.includes('Sri Lanka Tours 2026 | Private Driver');
  console.log(
    ok
      ? '[vercel-spa-index] OK: prerendered /de/touren has self-canonical + localized title'
      : '[vercel-spa-index] WARN: /de/touren HTML missing canonical/localized title',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /de/touren/index.html');
}

const kandyRu = path.join(browserDir, 'ru', 'туры', 'однодневный-тур-канди', 'index.html');
if (fs.existsSync(kandyRu)) {
  const html = fs.readFileSync(kandyRu, 'utf8');
  const canonicalOk =
    html.includes('rel="canonical"') &&
    html.includes(encodeURIComponent('однодневный-тур-канди'));
  const titleOk = !html.includes('Sri Lanka Tours 2026 | Private Driver');
  console.log(
    canonicalOk && titleOk
      ? '[vercel-spa-index] OK: prerendered RU Kandy tour has self-canonical + tour title'
      : '[vercel-spa-index] WARN: RU Kandy tour HTML missing canonical/tour title',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /ru/туры/однодневный-тур-канди/index.html');
}

const arHome = path.join(browserDir, 'ar', 'index.html');
if (fs.existsSync(arHome)) {
  const html = fs.readFileSync(arHome, 'utf8');
  const ok = /<html[^>]*lang="ar"/.test(html) && /<html[^>]*dir="rtl"/.test(html);
  console.log(
    ok
      ? '[vercel-spa-index] OK: prerendered /ar is lang="ar" dir="rtl"'
      : '[vercel-spa-index] WARN: /ar/index.html missing lang="ar" / dir="rtl"',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /ar/index.html');
}

const zhHome = path.join(browserDir, 'zh-hk', 'index.html');
if (fs.existsSync(zhHome)) {
  const html = fs.readFileSync(zhHome, 'utf8');
  console.log(
    /<html[^>]*lang="zh-HK"/.test(html)
      ? '[vercel-spa-index] OK: prerendered /zh-hk is lang="zh-HK"'
      : '[vercel-spa-index] WARN: /zh-hk/index.html missing lang="zh-HK"',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /zh-hk/index.html');
}

const jaHome = path.join(browserDir, 'ja', 'index.html');
if (fs.existsSync(jaHome)) {
  const html = fs.readFileSync(jaHome, 'utf8');
  console.log(
    /<html[^>]*lang="ja"/.test(html)
      ? '[vercel-spa-index] OK: prerendered /ja is lang="ja"'
      : '[vercel-spa-index] WARN: /ja/index.html missing lang="ja"',
  );
} else {
  console.warn('[vercel-spa-index] WARN: missing prerendered /ja/index.html');
}

