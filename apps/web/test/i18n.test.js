import { describe, expect, it } from 'vitest';
import { tFor } from '../app/i18n/index.js';

describe('site text', () => {
  it('translates with plurals and interpolation', () => {
    expect(tFor()('common.courseCount', { count: 1 })).toBe('1 course');
    expect(tFor()('common.courseCount', { count: 3 })).toBe('3 courses');
    expect(tFor()('search.results', { count: 2, q: 'py' })).toBe('2 results for “py”');
  });
});
