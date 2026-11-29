import { describe, expect, it } from 'vitest';
import { alternatePath, localeFromPath, localePath, stripLocale, tFor, withLocale } from '../app/i18n/index.js';
import en from '../app/i18n/en.js';
import hi from '../app/i18n/hi.js';

describe('i18n paths', () => {
  it('detects and strips the Hindi prefix', () => {
    expect(localeFromPath('/hi')).toBe('hi');
    expect(localeFromPath('/hi/courses/python')).toBe('hi');
    expect(localeFromPath('/history')).toBe('en');
    expect(stripLocale('/hi/courses')).toBe('/courses');
    expect(stripLocale('/hi')).toBe('/');
  });

  it('prefixes only public pages', () => {
    expect(localePath('hi', '/')).toBe('/hi');
    expect(localePath('hi', '/courses/python?x=1')).toBe('/hi/courses/python?x=1');
    expect(localePath('hi', '/checkout/course/python')).toBe('/checkout/course/python');
    expect(localePath('hi', '/login')).toBe('/login');
    expect(localePath('hi', '?page=2')).toBe('?page=2');
    expect(localePath('en', '/courses')).toBe('/courses');
  });

  it('switches language and tags API calls', () => {
    expect(alternatePath('/courses', '?level=beginner')).toBe('/hi/courses?level=beginner');
    expect(alternatePath('/hi/blog/x')).toBe('/blog/x');
    expect(withLocale('/courses?limit=4', new Request('http://x/hi/courses'))).toBe('/courses?limit=4&locale=hi');
    expect(withLocale('/tracks', '/hi')).toBe('/tracks?locale=hi');
    expect(withLocale('/tracks', '/programs')).toBe('/tracks');
  });
});

describe('dictionaries', () => {
  /** @param {any} o @param {string} [p] @returns {string[]} */
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
  it('Hindi has every English key', () => {
    expect(keys(hi).sort()).toEqual(keys(en).sort());
  });
  it('translates with plurals and interpolation', () => {
    expect(tFor('hi')('common.courseCount', { count: 3 })).toBe('3 कोर्स');
    expect(tFor('en')('common.courseCount', { count: 1 })).toBe('1 course');
    expect(tFor('en')('search.results', { count: 2, q: 'py' })).toBe('2 results for “py”');
  });
});
