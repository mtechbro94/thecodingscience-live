const SITE = 'The Coding Science';
const ORIGIN = 'https://thecodingscience.com';

/**
 * Build route meta tags: title, description, canonical and Open Graph.
 * @param {{ title?: string, description?: string, path?: string, image?: string }} m
 */
export function seo({ title, description, path = '/', image }) {
  const fullTitle = title ? `${title} · ${SITE}` : `${SITE} · Live tech courses and career tracks`;
  return [
    { title: fullTitle },
    ...(description ? [{ name: 'description', content: description }, { property: 'og:description', content: description }] : []),
    { property: 'og:title', content: fullTitle },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: ORIGIN + path },
    ...(image ? [{ property: 'og:image', content: image }] : []),
    { tagName: 'link', rel: 'canonical', href: ORIGIN + path },
  ];
}
