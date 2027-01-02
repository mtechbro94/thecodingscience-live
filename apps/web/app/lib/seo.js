import { tFor } from '~/i18n';

const ORIGIN = 'https://thecodingscience.com';

/** @param {string | null | undefined} url */
function toAbsoluteUrl(url) {
  if (!url) return `${ORIGIN}/brand/og.png`;
  if (/^https?:\/\//i.test(url)) return url;
  return `${ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

/** @param {string | null | undefined} value @param {string} fallback */
function cleanDescription(value, fallback) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim() || fallback;
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

/**
 * Build route meta tags: title, description, robots, Open Graph, and Twitter cards.
 * On public pages SiteLayout adds canonical and og:url; pages outside it (auth) pass `path`.
 * @param {{ title?: string, description?: string | null, image?: string | null, path?: string, type?: string, noindex?: boolean, keywords?: string }} m
 */
export function seo({ title, description, image, path, type = 'website', noindex = false, keywords }) {
  const t = tFor();
  const site = t('brand');
  const fullTitle = title ? `${title} · ${site}` : `${site} · ${t('meta.defaultTitle')}`;
  const desc = cleanDescription(description, t('meta.home'));
  const absImage = toAbsoluteUrl(image);
  return [
    { title: fullTitle },
    { name: 'description', content: desc },
    ...(keywords ? [{ name: 'keywords', content: keywords }] : []),
    { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' },
    { property: 'og:site_name', content: site },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: desc },
    { property: 'og:type', content: type },
    { property: 'og:image', content: absImage },
    { property: 'og:image:alt', content: fullTitle },
    { property: 'og:locale', content: 'en_IN' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: fullTitle },
    { name: 'twitter:description', content: desc },
    { name: 'twitter:image', content: absImage },
    ...(path ? [{ property: 'og:url', content: ORIGIN + path }, { tagName: 'link', rel: 'canonical', href: ORIGIN + path }] : []),
  ];
}

/**
 * Meta for a static public page from dictionary keys.
 * @param {unknown} _args @param {string} [titleKey] @param {string} [descKey] @param {{ noindex?: boolean, path?: string, keywords?: string }} [opts]
 */
export function pageSeo(_args, titleKey, descKey, opts = {}) {
  const t = tFor();
  return seo({ title: titleKey ? t(titleKey) : undefined, description: descKey ? t(descKey) : undefined, ...opts });
}
