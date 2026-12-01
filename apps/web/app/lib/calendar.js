/**
 * "Add to calendar" for a live class: a Google Calendar link and an .ics file (Apple Calendar,
 * Outlook). Built in the browser from the session; the event links to the course dashboard,
 * where the join button appears 15 minutes before class.
 */

/** @typedef {{ id: number, title: string, starts_at: string, ends_at: string, course_id: number, course_title?: string }} ClassSession */

/** 20261215T133000Z @param {string | Date} d */
const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Escape text for an .ics field (RFC 5545). @param {string} s */
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => `\\${c}`);

/** @param {ClassSession} s */
const summary = (s) => (s.course_title ? `${s.course_title}: ${s.title}` : s.title);

/** @param {ClassSession} s @param {string} origin */
export function googleCalendarUrl(s, origin) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: summary(s),
    dates: `${stamp(s.starts_at)}/${stamp(s.ends_at)}`,
    details: `Join from your dashboard: ${origin}/dashboard/courses/${s.course_id}`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

/** @param {ClassSession} s @param {string} origin */
export function icsFile(s, origin) {
  const link = `${origin}/dashboard/courses/${s.course_id}`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Coding Science//Classes//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:class-${s.id}@thecodingscience.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(s.starts_at)}`,
    `DTEND:${stamp(s.ends_at)}`,
    `SUMMARY:${esc(summary(s))}`,
    `DESCRIPTION:${esc(`Join from your dashboard: ${link}`)}`,
    `URL:${link}`,
    'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', `DESCRIPTION:${esc(summary(s))}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

/** data: URL for the .ics download link. @param {ClassSession} s @param {string} origin */
export const icsHref = (s, origin) => `data:text/calendar;charset=utf-8,${encodeURIComponent(icsFile(s, origin))}`;
