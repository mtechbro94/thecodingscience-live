import { describe, expect, it } from 'vitest';
import { googleCalendarUrl, icsFile, icsHref } from '../app/lib/calendar.js';

const session = { id: 7, title: 'Loops, lists; and more', starts_at: '2026-12-15T13:30:00.000Z', ends_at: '2026-12-15T15:30:00.000Z', course_id: 3, course_title: 'Python' };

describe('add to calendar', () => {
  it('builds a Google Calendar link in UTC with the dashboard link', () => {
    const u = new URL(googleCalendarUrl(session, 'https://tcs.test'));
    expect(u.hostname).toBe('calendar.google.com');
    expect(u.searchParams.get('dates')).toBe('20261215T133000Z/20261215T153000Z');
    expect(u.searchParams.get('text')).toBe('Python: Loops, lists; and more');
    expect(u.searchParams.get('details')).toContain('https://tcs.test/dashboard/courses/3');
  });

  it('writes a valid, escaped .ics event with a 15-minute alarm', () => {
    const ics = icsFile(session, 'https://tcs.test');
    expect(ics.split('\r\n')).toEqual(expect.arrayContaining([
      'BEGIN:VEVENT', 'UID:class-7@thecodingscience.com', 'DTSTART:20261215T133000Z', 'DTEND:20261215T153000Z',
      'SUMMARY:Python: Loops\\, lists\\; and more', 'TRIGGER:-PT15M', 'END:VCALENDAR',
    ]));
    expect(icsHref(session, 'https://tcs.test')).toMatch(/^data:text\/calendar;charset=utf-8,BEGIN%3AVCALENDAR/);
  });
});
