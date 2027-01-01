/**
 * Sync catalog routerLink + slug fields from TOUR_SLUG_MAP so listings never
 * emit bare root slugs like /circuit-2-jours-ella-kandy.
 */
const fs = require('fs');
const path = require('path');

const { LANGS, ROUTE_MAP, TOUR_SLUG_MAP, LEGACY_LOCALIZED_SLUGS } = require('./i18n-maps');

const langs = [...LANGS];
const root = path.join(__dirname, '..', 'src', 'assets', 'i18n');

function resolveTourId(item) {
  const key = item.filecode || item.id;
  if (TOUR_SLUG_MAP[key]) return key;
  if (LEGACY_LOCALIZED_SLUGS[item.slug]) return LEGACY_LOCALIZED_SLUGS[item.slug];
  for (const [id, slugs] of Object.entries(TOUR_SLUG_MAP)) {
    if (Object.values(slugs).includes(item.slug) || Object.values(slugs).includes(key)) {
      return id;
    }
  }
  return null;
}

for (const lang of langs) {
  const file = path.join(root, lang, 'tours.json');
  if (!fs.existsSync(file)) {
    console.warn(`[sync-tour-catalog-links] ${lang}: tours.json missing, skipped`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const segment = ROUTE_MAP.tours[lang];
  let n = 0;

  const patchItem = (item) => {
    const tourId = resolveTourId(item);
    if (!tourId) return item;
    const slug = TOUR_SLUG_MAP[tourId][lang];
    n += 1;
    return {
      ...item,
      id: tourId,
      filecode: tourId,
      slug,
      routerLink: `/${lang}/${segment}/${slug}`,
    };
  };

  if (data.catalog) {
    for (const group of ['dayTours', 'multiDayTours']) {
      if (Array.isArray(data.catalog[group])) {
        data.catalog[group] = data.catalog[group].map(patchItem);
      }
    }
  }

  if (data.details) {
    for (const [id, detail] of Object.entries(data.details)) {
      const tourId = TOUR_SLUG_MAP[id] ? id : resolveTourId(detail);
      if (!tourId || !TOUR_SLUG_MAP[tourId]) continue;
      const slug = TOUR_SLUG_MAP[tourId][lang];
      data.details[id] = {
        ...detail,
        id: tourId,
        filecode: tourId,
        slug,
      };
      n += 1;
    }
  }

  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  console.log(`[sync-tour-catalog-links] ${lang}: updated ${n} entries`);
}
