/** Course workspace reads shared by the student, trainer and admin views. */

/** @param {import('knex').Knex} db */
export function courseContent(db) {
  return {
    /** @param {number} courseId */
    async load(courseId) {
      const [modules, recordings, resources, announcements] = await Promise.all([
        db('course_modules').where({ course_id: courseId }).orderBy('position').select('id', 'title', 'lessons'),
        db('course_recordings').where({ course_id: courseId }).orderBy([{ column: 'position' }, { column: 'id' }])
          .select('id', 'title', 'url', 'provider', 'position', 'created_at'),
        db('course_resources as r').leftJoin('media as m', 'm.id', 'r.media_id').where('r.course_id', courseId).orderBy('r.id', 'desc')
          .select('r.id', 'r.title', 'r.file_type', 'r.created_at', db.raw('coalesce(r.url, m.url) as url')),
        db('course_announcements as a').leftJoin('users as u', 'u.id', 'a.author_id').where('a.course_id', courseId)
          .orderBy('a.created_at', 'desc').limit(50).select('a.id', 'a.title', 'a.body', 'a.created_at', 'u.name as author'),
      ]);
      return { modules, recordings, resources, announcements };
    },

    /** Active student ids for a course (announcement + recording fan-out). @param {number} courseId */
    studentIds: (courseId) => db('enrollments').where({ course_id: courseId, status: 'active' }).pluck('user_id'),

    /** Recording ids completed, filtered to recordings that still exist. @param {any} progress @param {number[]} recordingIds */
    completed(progress, recordingIds) {
      const done = new Set(Array.isArray(progress?.completed) ? progress.completed : []);
      return recordingIds.filter((id) => done.has(id));
    },
  };
}
