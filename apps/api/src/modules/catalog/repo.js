/** SQL for courses, career tracks and combo programs (public reads). */

/** @param {import('knex').Knex} db */
export function catalogRepo(db) {
  const coverUrl = (/** @type {string} */ alias, /** @type {string} */ col) =>
    db.raw(`(select url from media m where m.id = ${alias}.${col}) as cover_url`);

  const courseCard = (/** @type {import('knex').Knex.QueryBuilder} */ q) =>
    q.select(
      'c.id', 'c.slug', 'c.title', 'c.summary', 'c.level', 'c.duration', 'c.price_paise', 'c.original_price_paise', 'c.featured', 'c.mode', 'c.next_batch_at', 'c.seats_left',
      db.raw(`(select min(b.starts_at) from course_batches b where b.course_id = c.id and b.status = 'open' and b.starts_at > now()) as next_open_batch_at`),
      coverUrl('c', 'cover_media_id'),
      db.raw(`(select round(avg(rating)::numeric, 1)::float from course_reviews r where r.course_id = c.id and r.status = 'approved') as rating`),
      db.raw(`(select count(*)::int from course_reviews r where r.course_id = c.id and r.status = 'approved') as review_count`),
    );

  return {
    courseCard,
    /** @param {{ q?: string, level?: string, featured?: boolean }} f */
    coursesQuery(f) {
      const q = db('courses as c').where('c.status', 'published');
      if (f.level) q.where('c.level', f.level);
      if (f.featured) q.where('c.featured', true);
      const term = f.q;
      if (term) q.where((w) => w.whereRaw(`c.search @@ websearch_to_tsquery('english', ?)`, [term]).orWhereRaw('c.title % ?', [term]));
      return q;
    },
    /** @param {string} slug */
    courseBySlug: (slug) =>
      courseCard(db('courses as c'))
        .select('c.description_md', 'c.trainer_id', 'c.created_at', 'c.updated_at', 'c.outcomes', 'c.prerequisites', 'c.tools', 'c.projects', 'c.schedule', 'c.certificate', 'c.faq_md', 'c.audience', 'c.preview_url')
        .where({ 'c.slug': slug, 'c.status': 'published' })
        .first(),
    /** @param {number} legacyId */
    courseSlugByLegacyId: (legacyId) => db('courses').where({ legacy_id: legacyId, status: 'published' }).first('slug'),
    /** @param {number} courseId */
    modules: (courseId) => db('course_modules').where({ course_id: courseId }).orderBy('position').select('id', 'title', 'lessons'),
    /** @param {number} userId */
    trainer: (userId) =>
      db('users as u').leftJoin('trainer_profiles as t', 't.user_id', 'u.id').where('u.id', userId)
        .first('u.id', 'u.name', db.raw('(select url from media m where m.id = u.avatar_media_id) as avatar_url'),
          't.bio', 't.specialization', 't.expertise', 't.experience_years', 't.education',
          db.raw('(select slug from team_members tm where tm.user_id = u.id and tm.is_active = true limit 1) as team_slug')),
    /** @param {number} courseId */
    reviewsQuery: (courseId) =>
      db('course_reviews as r').join('users as u', 'u.id', 'r.user_id').where({ 'r.course_id': courseId, 'r.status': 'approved' }),

    tracksQuery: () => db('career_tracks as t').where('t.status', 'published'),
    trackCard: (/** @type {import('knex').Knex.QueryBuilder} */ q) =>
      q.select('t.id', 't.slug', 't.name', 't.summary', 't.duration', 't.price_paise', 't.original_price_paise', 't.badge', 't.is_featured', coverUrl('t', 'cover_media_id'),
        db.raw('(select count(*)::int from career_track_courses tc where tc.track_id = t.id) as course_count')),
    /** @param {string} slug */
    trackBySlug: (slug) => db('career_tracks as t').where({ 't.slug': slug, 't.status': 'published' }).first('t.*', coverUrl('t', 'cover_media_id')),
    /** @param {number} trackId */
    trackCourses: (trackId) =>
      courseCard(db('career_track_courses as tc').join('courses as c', 'c.id', 'tc.course_id'))
        .select('tc.position', 'tc.is_required').where('tc.track_id', trackId).where('c.status', 'published').orderBy('tc.position'),

    combos: () => db('combo_programs as p').where('p.status', 'published').orderBy([{ column: 'p.sort_order' }, { column: 'p.id' }])
      .select('p.id', 'p.slug', 'p.name', 'p.description', 'p.price_paise', 'p.original_price_paise', 'p.badge'),
    /** @param {number[]} ids */
    comboCourses: (ids) =>
      db('combo_program_courses as pc').join('courses as c', 'c.id', 'pc.course_id').whereIn('pc.program_id', ids).where('c.status', 'published')
        .orderBy('pc.position').select('pc.program_id', 'c.id', 'c.slug', 'c.title'),
  };
}
