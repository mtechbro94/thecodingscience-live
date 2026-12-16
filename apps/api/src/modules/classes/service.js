import { randomInt } from 'node:crypto';
import { AppError, notFound } from '../../middleware/errors.js';
import { notify } from '../../lib/events.js';
import { env } from '../../config/env.js';
import { classReminderEmail } from '../../emails/index.js';
import { logger } from '../../lib/logger.js';

/** Join links open this long before a class starts, so they can't be passed around days ahead. */
export const JOIN_EARLY_MIN = 15;

/**
 * Batches, live class sessions and certificates.
 * @param {import('knex').Knex} db
 */
export function classesService(db) {
  /** Active enrollments per batch, as a subquery. */
  const enrolledCount = () => db.raw('(select count(*)::int from enrollments e where e.batch_id = b.id and e.status = \'active\') as enrolled');

  /** @param {any} b */
  const withSeats = (b) => ({ ...b, seats_left: b.seats == null ? null : Math.max(0, b.seats - (b.enrolled ?? 0)) });

  /**
   * A session as a student sees it: the join link only inside the join window.
   * @param {any} s @param {Date} [now]
   */
  function forStudent(s, now = new Date()) {
    const start = new Date(s.starts_at).getTime();
    const end = start + s.duration_min * 60_000;
    const open = now.getTime() >= start - JOIN_EARLY_MIN * 60_000 && now.getTime() <= end;
    const { join_url: link, meet_url: meet, reminder_sent_at: _r, ...rest } = s;
    return { ...rest, ends_at: new Date(end).toISOString(), join_open: open, join_url: open ? (link || meet || null) : null, has_link: !!(link || meet) };
  }

  /** Six-character groups from an alphabet without look-alikes (0/O, 1/I). */
  function newCode() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const part = () => Array.from({ length: 4 }, () => abc[randomInt(abc.length)]).join('');
    return `TCS-${part()}-${part()}`;
  }

  /** Prefixed non-enumerable certificate code matching the 5 templates (CC, IN, PC, AP, PA). @param {string} kind */
  function newTypedCode(kind) {
    const prefixMap = /** @type {Record<string, string>} */ ({
      course: 'CC',
      internship: 'IN',
      program: 'PC',
      appreciation: 'AP',
      participation: 'PA',
    });
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const suffix = Array.from({ length: 6 }, () => abc[randomInt(abc.length)]).join('');
    const prefix = prefixMap[kind] ?? 'CC';
    const year = new Date().getUTCFullYear();
    return `TCS-${prefix}-${year}-${suffix}`;
  }

  return {
    withSeats,
    forStudent,

    /** Open batches that haven't started more than a week ago, soonest first. @param {number} courseId */
    async openBatches(courseId) {
      const rows = await db('course_batches as b').where({ 'b.course_id': courseId, 'b.status': 'open' })
        .where('b.starts_at', '>', db.raw("now() - interval '7 days'"))
        .orderBy('b.starts_at').select('b.id', 'b.name', 'b.starts_at', 'b.schedule', 'b.mode', 'b.seats', enrolledCount());
      return rows.map(({ enrolled: _e, ...b }) => {
        const s = withSeats({ ...b, enrolled: _e });
        delete s.enrolled;
        return s;
      });
    },

    /** All batches of a course with counts and sessions (staff view). @param {number} courseId */
    async courseBatches(courseId) {
      const batches = await db('course_batches as b').where('b.course_id', courseId).orderBy('b.starts_at', 'desc').select('b.*', enrolledCount());
      const sessions = batches.length
        ? await db('class_sessions').whereIn('batch_id', batches.map((b) => b.id)).orderBy('starts_at').select('id', 'batch_id', 'title', 'starts_at', 'duration_min', 'join_url', 'reminder_sent_at')
        : [];
      return batches.map((b) => ({ ...withSeats(b), sessions: sessions.filter((s) => s.batch_id === b.id) }));
    },

    /**
     * Check a batch can take one more student (open, belongs to the course, seats left).
     * @param {import('knex').Knex} trx @param {number} batchId @param {number} courseId @param {number} [ignoreUserId]
     */
    async assertJoinable(trx, batchId, courseId, ignoreUserId) {
      const b = await trx('course_batches').where({ id: batchId }).forUpdate().first();
      if (!b || b.course_id !== courseId) throw new AppError('validation_failed', 'Pick a batch of this course', { batchId: ['Pick a batch of this course'] });
      if (b.status !== 'open') throw new AppError('conflict', 'This batch is no longer taking students', { batchId: ['This batch is no longer taking students'] });
      if (b.seats != null) {
        const q = trx('enrollments').where({ batch_id: batchId, status: 'active' });
        if (ignoreUserId) q.whereNot('user_id', ignoreUserId);
        const n = Number((await q.count({ n: '*' }).first())?.n ?? 0);
        if (n >= b.seats) throw new AppError('conflict', 'This batch is full. Please pick another one.', { batchId: ['This batch is full'] });
      }
      return b;
    },

    /** Upcoming and live sessions for a student's batches. @param {number} userId @param {{ courseId?: number, days?: number, limit?: number }} [o] */
    async studentSessions(userId, o = {}) {
      const q = db('class_sessions as s').join('course_batches as b', 'b.id', 's.batch_id')
        .join('enrollments as e', function joinEnrollment() { this.on('e.batch_id', 'b.id').andOn('e.user_id', db.raw('?', [userId])); })
        .join('courses as c', 'c.id', 'b.course_id')
        .where('e.status', 'active')
        .whereRaw("s.starts_at + make_interval(mins => s.duration_min) > now()")
        .orderBy('s.starts_at').limit(o.limit ?? 20)
        .select('s.id', 's.title', 's.starts_at', 's.duration_min', 's.join_url', 'b.meet_url', 'b.name as batch_name', 'c.id as course_id', 'c.title as course_title');
      if (o.courseId) q.where('c.id', o.courseId);
      if (o.days) q.whereRaw('s.starts_at < now() + make_interval(days => ?)', [o.days]);
      return (await q).map((s) => forStudent(s));
    },

    /**
     * Issue (or return the existing) certificate for an enrolled student.
     * @param {{ userId: number, courseId: number, issuedBy?: number | null }} p
     */
    async issueCertificate({ userId, courseId, issuedBy = null }) {
      const existing = await db('certificates').where({ user_id: userId, course_id: courseId, kind: 'course' }).first();
      if (existing && !existing.revoked_at) return { certificate: existing, created: false };
      const e = await db('enrollments as e').join('users as u', 'u.id', 'e.user_id').join('courses as c', 'c.id', 'e.course_id')
        .where({ 'e.user_id': userId, 'e.course_id': courseId, 'e.status': 'active' }).first('u.name', 'c.title');
      if (!e) throw notFound('Active enrollment');
      let row;
      if (existing) {
        [row] = await db('certificates').where({ id: existing.id }).update({ revoked_at: null, issued_at: db.fn.now(), issued_by: issuedBy, name: e.name }).returning('*');
      } else {
        for (let i = 0; i < 5 && !row; i++) {
          [row] = await db('certificates').insert({ kind: 'course', code: newCode(), user_id: userId, course_id: courseId, name: e.name, issued_by: issuedBy })
            .onConflict('code').ignore().returning('*');
        }
      }
      if (!row) throw new AppError('conflict', 'Could not allocate a unique certificate ID');
      await notify(db, [userId], 'certificate.issued', { courseId, courseTitle: e.title, code: row.code });
      return { certificate: row, created: true };
    },

    /**
     * Issue any of the 5 certificate templates from the admin panel (course, internship, program,
     * appreciation, or participation), optionally unlinked from a user account or course enrollment.
     * @param {{ kind: string, name: string, title: string, userId?: number | null, courseId?: number | null, trackId?: number | null, trackLabel?: string | null, domain?: string | null, period?: string | null, venue?: string | null, issuedAt?: Date | string | null, code?: string }} p
     * @param {number | null} issuedBy
     */
    async issueCustomCertificate(p, issuedBy = null) {
      if (p.code) {
        const dup = await db('certificates').where({ code: p.code }).first('id');
        if (dup) throw new AppError('conflict', 'A certificate with that ID already exists', { code: ['Already in use'] });
      }
      if (p.userId && !(await db('users').where({ id: p.userId }).first('id'))) {
        throw new AppError('validation_failed', 'Selected user not found', { userId: ['User not found'] });
      }
      if (p.courseId && !(await db('courses').where({ id: p.courseId }).first('id'))) {
        throw new AppError('validation_failed', 'Selected course not found', { courseId: ['Course not found'] });
      }
      if (p.trackId && !(await db('career_tracks').where({ id: p.trackId }).first('id'))) {
        throw new AppError('validation_failed', 'Selected track not found', { trackId: ['Track not found'] });
      }
      const issuedAt = typeof p.issuedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.issuedAt)
        ? new Date(`${p.issuedAt}T12:00:00+05:30`)
        : p.issuedAt;
      const payload = {
        kind: p.kind,
        name: p.name,
        title: p.title,
        user_id: p.userId ?? null,
        course_id: p.courseId ?? null,
        track_id: p.trackId ?? null,
        track_label: p.trackLabel ?? null,
        domain: p.domain ?? null,
        period: p.period ?? null,
        venue: p.venue ?? null,
        issued_by: issuedBy,
        ...(issuedAt ? { issued_at: issuedAt } : {}),
      };
      let row;
      if (p.code) {
        [row] = await db('certificates').insert({ ...payload, code: p.code }).returning('*');
      } else {
        for (let i = 0; i < 8 && !row; i++) {
          [row] = await db('certificates').insert({ ...payload, code: newTypedCode(p.kind) }).onConflict('code').ignore().returning('*');
        }
      }
      if (!row) throw new AppError('conflict', 'Could not allocate a unique certificate ID');
      if (row.user_id) {
        await notify(db, [row.user_id], 'certificate.issued', { courseId: row.course_id, courseTitle: row.title, code: row.code });
      }
      return row;
    },

    /** Public verification across all 5 certificate kinds. @param {string} code */
    certificateByCode: (code) => db('certificates as k')
      .leftJoin('courses as c', 'c.id', 'k.course_id')
      .leftJoin('career_tracks as tr', 'tr.id', 'k.track_id')
      .leftJoin('users as t', 't.id', 'c.trainer_id')
      .where('k.code', code.toUpperCase())
      .first(
        'k.code',
        'k.kind',
        'k.name',
        'k.issued_at',
        'k.revoked_at',
        db.raw('coalesce(k.title, c.title, tr.name) as course_title'),
        'c.slug as course_slug',
        'tr.slug as track_slug',
        db.raw(`coalesce(
          k.track_label,
          tr.name,
          (select ct.name || ' · ' || initcap(c.level::text)
           from career_track_courses ctc
           join career_tracks ct on ct.id = ctc.track_id
           where ctc.course_id = c.id
           order by ct.sort_order, ct.id
           limit 1),
          initcap(c.level::text)
        ) as track_label`),
        'k.domain',
        db.raw('coalesce(k.period, c.duration, tr.duration) as duration'),
        'k.venue',
        't.name as trainer_name',
      ),

    /**
     * Email + in-app reminder for classes starting within the next hour; each session is reminded once.
     * Runs every 5 minutes on the job queue. @param {import('../../services/mailer.js').Mailer} mailer
     */
    async sendClassReminders(mailer) {
      const due = await db('class_sessions as s').join('course_batches as b', 'b.id', 's.batch_id').join('courses as c', 'c.id', 'b.course_id')
        .whereNull('s.reminder_sent_at').where('s.starts_at', '>', db.fn.now()).where('s.starts_at', '<=', db.raw("now() + interval '60 minutes'"))
        .select('s.id', 's.title', 's.starts_at', 'b.id as batch_id', 'c.id as course_id', 'c.title as course_title');
      let sent = 0;
      for (const s of due) {
        // Claim first so two workers never send the same reminder.
        const claimed = await db('class_sessions').where({ id: s.id }).whereNull('reminder_sent_at').update({ reminder_sent_at: db.fn.now() });
        if (!claimed) continue;
        const students = await db('enrollments as e').join('users as u', 'u.id', 'e.user_id')
          .where({ 'e.batch_id': s.batch_id, 'e.status': 'active' }).select('u.id', 'u.email', 'u.name', 'u.locale');
        await notify(db, students.map((u) => u.id), 'class.reminder', { courseId: s.course_id, courseTitle: s.course_title, title: s.title, startsAt: s.starts_at });
        for (const u of students) {
          await mailer.send({ to: u.email, ...classReminderEmail({ name: u.name, course: s.course_title, title: s.title, startsAt: s.starts_at, link: `${env.WEB_ORIGIN}/dashboard/courses/${s.course_id}`, locale: u.locale }) })
            .catch((err) => logger.warn({ err, sessionId: s.id }, 'class reminder email failed'));
          sent++;
        }
      }
      return { sessions: due.length, emails: sent };
    },
  };
}
