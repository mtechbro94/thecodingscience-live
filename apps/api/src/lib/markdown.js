import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const OPTIONS = {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'h3', 'h4', 'del', 'pre', 'code', 'figure', 'figcaption'],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    code: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }),
    img: sanitizeHtml.simpleTransform('img', { loading: 'lazy' }),
  },
};

/** Markdown → sanitised HTML (blogs, course descriptions). @param {string | null | undefined} md */
export function renderMarkdown(md) {
  if (!md) return '';
  return sanitizeHtml(/** @type {string} */ (marked.parse(md, { async: false, gfm: true })), OPTIONS);
}
