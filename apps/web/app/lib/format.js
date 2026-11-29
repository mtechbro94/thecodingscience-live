export { formatINR } from '@tcs/shared';

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
/** @param {string | Date | null | undefined} d */
export function formatDate(d) {
  return d ? dateFmt.format(new Date(d)) : '';
}

/** @param {string} level */
export function levelLabel(level) {
  return level === 'all' ? 'All levels' : level.charAt(0).toUpperCase() + level.slice(1);
}
