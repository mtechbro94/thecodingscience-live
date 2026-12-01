import { tFor } from '~/i18n';

const ORIGIN = 'https://thecodingscience.com';

/**
 * Build route meta tags: title, description and Open Graph. On public pages SiteLayout adds canonical,
 * og:url for the current page; pages outside it (auth) pass `path` to get a canonical.
 * @param {{ title?: string, description?: string, image?: string, path?: string }} m
 */
export function seo({ title, description, image, path }) {
  const t = tFor();
  const site = t('brand');
  const fullTitle = title ? `${title} · ${site}` : `${site} · ${t('meta.defaultTitle')}`;
  return [
    { title: fullTitle },
    ...(description ? [{ name: 'description', content: description }, { property: 'og:description', content: description }] : []),
    { property: 'og:title', content: fullTitle },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: image ?? `${ORIGIN}/brand/og.png` },
    ...(path ? [{ property: 'og:url', content: ORIGIN + path }, { tagName: 'link', rel: 'canonical', href: ORIGIN + path }] : []),
  ];
}

/**
 * Meta for a static public page from dictionary keys.
 * @param {unknown} _args @param {string} [titleKey] @param {string} [descKey]
 */
export function pageSeo(_args, titleKey, descKey) {
  const t = tFor();
  return seo({ title: titleKey ? t(titleKey) : undefined, description: descKey ? t(descKey) : undefined });
}
