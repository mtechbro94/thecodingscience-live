import { copyFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import * as T from './transform.js';

/**
 * Copy the legacy MySQL data into the new Postgres schema (architecture §8 "Migration").
 * Runs in one transaction: it either all lands or nothing does. With dryRun it rolls back at the end,
 * so you get the full report without writing.
 *
 * @typedef {{ tables: () => Promise<Set<string>>, rows: (table: string) => Promise<any[]> }} LegacySource
 * @typedef {{ counts: Record<string, number>, warnings: string[], skipped: Record<string, number> }} ImportReport
 *
 * @param {{
 *   source: LegacySource,
 *   db: import('knex').Knex,
 *   reset?: boolean,
 *   dryRun?: boolean,
 *   images?: { dir: string, uploadDir: string, publicUrl: (key: string) => string } | null,
 *   files?: { dir: string, uploadDir: string } | null,
 *   log?: (msg: string) => void,
 * }} opts
 * @returns {Promise<ImportReport>}
 */
export async function importLegacy({ source, db, reset = false, dryRun = false, images = null, files = null, log = () => {} }) {
  /** @type {ImportReport} */
  const report = { counts: {}, warnings: [], skipped: {} };
  const warn = (/** @type {string} */ m) => { report.warnings.push(m); };
  const skip = (/** @type {string} */ what, n = 1) => { report.skipped[what] = (report.skipped[what] ?? 0) + n; };
  const count = (/** @type {string} */ what, n = 1) => { report.counts[what] = (report.counts[what] ?? 0) + n; };
  const have = await source.tables();
  const rows = async (/** @type {string} */ t) => {
    if (!have.has(t)) { warn(`Legacy table ${t} not found; skipped.`); return []; }
    return source.rows(t);
  };
  /** Images copied this run, by legacy path → media id. @type {Map<string, number | null>} */
  const imageIds = new Map();

  const DRY = Symbol('dry-run');
  try {
    await db.transaction(async (trx) => {
      if (reset) {
        log('Clearing imported tables…');
        await trx.raw(`TRUNCATE courses, course_modules, course_reviews, career_tracks, combo_programs, coupons, orders, payments,
          enrollments, coupon_redemptions, unclaimed_payments, blogs, success_stories, internships, internship_applications,
          trainer_positions, trainer_applications, contact_messages, newsletter_subscribers, translations RESTART IDENTITY CASCADE`);
        // Users stay (some may have signed in since); the import matches them again by email.
      } else {
        const existing = await trx('courses').count({ n: '*' }).first();
        if (Number(existing?.n) > 0) throw new Error('The target database already has courses. Re-run with --reset to replace them, or import into an empty database.');
      }

      /** @param {unknown} ref @param {string} purpose @param {number | null} [owner] */
      async function media(ref, purpose, owner = null) {
        const img = T.imageRef(ref);
        if (!img || !images) { if (T.text(ref)) skip('images not copied'); return null; }
        if (imageIds.has(img.path)) return imageIds.get(img.path) ?? null;
        const src = path.join(images.dir, img.path);
        const info = await stat(src).catch(() => null);
        if (!info?.isFile()) { warn(`Image ${img.path} is missing from ${images.dir}.`); imageIds.set(img.path, null); return null; }
        const key = `public/legacy/${purpose}/${img.path.replace(/[^\w.\-/]/g, '_')}`;
        if (!dryRun) {
          const dest = path.join(images.uploadDir, key);
          await mkdir(path.dirname(dest), { recursive: true });
          await copyFile(src, dest);
        }
        const [m] = await trx('media').insert({ storage_key: key, url: images.publicUrl(key), mime: img.mime, size: info.size, uploaded_by: owner })
          .onConflict('storage_key').merge(['url']).returning('id');
        imageIds.set(img.path, m.id);
        count('media');
        return m.id;
      }

      // ── Users ────────────────────────────────────────────────────────────────
      log('Users…');
      /** legacy user id → new id @type {Map<number, number>} */
      const users = new Map();
      for (const r of await rows('users')) {
        const u = T.user(r);
        if (!u.row.email.includes('@')) { skip('users without a valid email'); continue; }
        const found = await trx('users').where('email', u.row.email).first('id', 'legacy_id');
        if (found) {
          users.set(u.row.legacy_id, found.id);
          if (found.legacy_id == null) await trx('users').where({ id: found.id }).update({ legacy_id: u.row.legacy_id });
          else warn(`Duplicate email ${u.row.email} (legacy users ${found.legacy_id} and ${u.row.legacy_id}); merged into one account.`);
          continue;
        }
        if (u.row.google_sub && (await trx('users').where('google_sub', u.row.google_sub).first('id'))) u.row.google_sub = null;
        if (u.row.password_hash === '!reset-required') warn(`${u.row.role} ${u.row.email} had no usable password; they need to use "Forgot password".`);
        const [row] = await trx('users').insert(u.row).returning('id');
        users.set(u.row.legacy_id, row.id);
        if (u.trainer) await trx('trainer_profiles').insert({ user_id: row.id, ...u.trainer });
        const avatar = await media(u.image, 'avatar', row.id);
        if (avatar) await trx('users').where({ id: row.id }).update({ avatar_media_id: avatar });
        count('users');
      }
      const userId = (/** @type {unknown} */ id) => (id == null ? null : users.get(Number(id)) ?? null);

      // ── Courses ──────────────────────────────────────────────────────────────
      log('Courses…');
      /** @type {Map<number, { id: number, price: number }>} */
      const courses = new Map();
      const courseSlug = T.slugPool();
      for (const r of await rows('courses')) {
        const title = T.text(r.name) ?? T.text(r.title) ?? `Course ${r.id}`;
        const status = r.status ? (['published', 'draft', 'archived'].includes(r.status) ? r.status : 'published') : (r.is_active == null || T.bool(r.is_active) ? 'published' : 'archived');
        const price = T.paise(r.price);
        const trainer = userId(r.trainer_id);
        const [c] = await trx('courses').insert({
          slug: courseSlug(r.slug ?? title, `course-${r.id}`), title, summary: T.text(r.summary), description_md: T.text(r.description),
          duration: T.text(r.duration), level: T.level(r.level), price_paise: price,
          trainer_id: trainer, status, featured: T.bool(r.featured ?? r.is_featured), legacy_id: Number(r.id),
          created_at: T.date(r.created_at) ?? undefined,
        }).returning('id');
        if (r.trainer_id && !trainer) warn(`Course "${title}" pointed at missing trainer ${r.trainer_id}; left unassigned.`);
        const cover = await media(r.image, 'cover');
        if (cover) await trx('courses').where({ id: c.id }).update({ cover_media_id: cover });
        const modules = T.curriculum(r.curriculum);
        if (modules.length) await trx('course_modules').insert(modules.map((m, i) => ({ course_id: c.id, position: i, title: m.title, lessons: JSON.stringify(m.lessons) })));
        courses.set(Number(r.id), { id: c.id, price });
        count('courses'); count('course_modules', modules.length);
      }
      const course = (/** @type {unknown} */ id) => (id == null ? null : courses.get(Number(id)) ?? null);

      // ── Orders, payments, enrollments ────────────────────────────────────────
      log('Enrollments and payments…');
      const seenUtr = new Set(); const seenProviderPayment = new Set();
      for (const r of await rows('enrollments')) {
        const uid = userId(r.user_id); const c = course(r.course_id);
        if (!uid || !c) { skip('enrollments with a missing user or course'); continue; }
        const e = T.enrollment(r, { coursePaise: c.price });
        if (e.payment.utr) {
          if (seenUtr.has(e.payment.utr) && e.payment.status !== 'rejected') { warn(`UTR ${e.payment.utr} was used on more than one legacy enrollment (#${r.id}); kept the first.`); e.payment.utr = null; }
          else seenUtr.add(e.payment.utr);
        }
        if (e.payment.provider_payment_id) {
          if (seenProviderPayment.has(e.payment.provider_payment_id)) e.payment.provider_payment_id = null;
          else seenProviderPayment.add(e.payment.provider_payment_id);
        }
        const [o] = await trx('orders').insert({ ...e.order, user_id: uid, item_id: c.id }).returning('id');
        await trx('payments').insert({ ...e.payment, order_id: o.id, raw: JSON.stringify(e.payment.raw) });
        count('orders'); count('payments');
        if (e.enrollment) {
          const ins = await trx('enrollments').insert({ ...e.enrollment, user_id: uid, course_id: c.id, order_id: o.id }).onConflict(['user_id', 'course_id']).ignore().returning('id');
          if (ins.length) count('enrollments'); else skip('duplicate enrollments');
        }
      }

      log('Reviews…');
      for (const r of await rows('course_reviews')) {
        const uid = userId(r.user_id); const c = course(r.course_id);
        const rating = Math.round(Number(r.rating));
        if (!uid || !c || !(rating >= 1 && rating <= 5)) { skip('reviews with a missing user/course or bad rating'); continue; }
        const ins = await trx('course_reviews').insert({ course_id: c.id, user_id: uid, rating, body: T.text(r.review_text), status: T.bool(r.is_approved) ? 'approved' : 'pending', created_at: T.date(r.created_at) ?? undefined })
          .onConflict(['course_id', 'user_id']).ignore().returning('id');
        if (ins.length) count('course_reviews'); else skip('duplicate reviews');
      }

      log('Coupons…');
      for (const r of await rows('coupons')) {
        const cp = T.coupon(r);
        if (!cp.code) { skip('coupons without a code'); continue; }
        const ins = await trx('coupons').insert(cp).onConflict('code').ignore().returning('id');
        if (ins.length) count('coupons'); else skip('duplicate coupon codes');
        if (Number(r.used_count) > 0) warn(`Coupon ${cp.code} had ${r.used_count} uses in the old site; the new usage count starts from its redemptions.`);
      }

      log('Unclaimed UPI payments…');
      for (const r of await rows('unclaimed_payments')) {
        const utr = T.text(r.utr);
        if (!utr) { skip('unclaimed payments without a UTR'); continue; }
        const ins = await trx('unclaimed_payments').insert({ utr, amount_paise: T.paise(r.amount), sender: T.text(r.sender), created_at: T.date(r.created_at) ?? undefined })
          .onConflict('utr').ignore().returning('id');
        if (ins.length) count('unclaimed_payments'); else skip('duplicate unclaimed UTRs');
      }

      // ── Programs ─────────────────────────────────────────────────────────────
      log('Career tracks and combos…');
      const trackSlug = T.slugPool();
      /** @type {Map<number, number>} */ const tracks = new Map();
      for (const r of await rows('career_tracks')) {
        const name = T.text(r.name) ?? `Track ${r.id}`;
        const [t] = await trx('career_tracks').insert({
          slug: trackSlug(r.slug ?? name, `track-${r.id}`), name, summary: T.text(r.summary), description: T.text(r.description), duration: T.text(r.duration),
          price_paise: T.paise(r.price), original_price_paise: T.paise(r.original_price, null) || null, badge: T.text(r.badge),
          outcomes: T.list(r.outcomes, /\r?\n/), requirements: T.list(r.requirements, /\r?\n/),
          is_featured: T.bool(r.is_featured), status: r.is_active == null || T.bool(r.is_active) ? 'published' : 'archived', sort_order: Number(r.sort_order) || 0,
          created_at: T.date(r.created_at) ?? undefined,
        }).returning('id');
        const cover = await media(r.image, 'cover');
        if (cover) await trx('career_tracks').where({ id: t.id }).update({ cover_media_id: cover });
        tracks.set(Number(r.id), t.id); count('career_tracks');
      }
      for (const r of await rows('career_track_courses')) {
        const t = tracks.get(Number(r.track_id)); const c = course(r.course_id);
        if (!t || !c) { skip('track courses with a missing track or course'); continue; }
        await trx('career_track_courses').insert({ track_id: t, course_id: c.id, position: Number(r.sort_order) || 0, is_required: r.is_required == null ? true : T.bool(r.is_required) }).onConflict(['track_id', 'course_id']).ignore();
      }
      const comboSlug = T.slugPool();
      /** @type {Map<number, number>} */ const combos = new Map();
      for (const r of await rows('combo_programs')) {
        const name = T.text(r.name) ?? `Combo ${r.id}`;
        const [p] = await trx('combo_programs').insert({
          slug: comboSlug(r.slug ?? name, `combo-${r.id}`), name, description: T.text(r.description),
          price_paise: T.paise(r.price), original_price_paise: T.paise(r.original_price, null) || null, badge: T.text(r.badge),
          status: r.is_active == null || T.bool(r.is_active) ? 'published' : 'archived', sort_order: Number(r.sort_order) || 0,
          created_at: T.date(r.created_at) ?? undefined,
        }).returning('id');
        combos.set(Number(r.id), p.id); count('combo_programs');
      }
      for (const r of await rows('combo_program_courses')) {
        const p = combos.get(Number(r.program_id)); const c = course(r.course_id);
        if (!p || !c) { skip('combo courses with a missing combo or course'); continue; }
        await trx('combo_program_courses').insert({ program_id: p, course_id: c.id, position: Number(r.sort_order) || 0 }).onConflict(['program_id', 'course_id']).ignore();
      }

      // ── Content ──────────────────────────────────────────────────────────────
      log('Blog posts…');
      const blogSlug = T.slugPool();
      for (const r of await rows('blogs')) {
        const title = T.text(r.title) ?? `Post ${r.id}`;
        const published = r.is_published == null || T.bool(r.is_published);
        const created = T.date(r.created_at);
        const [b] = await trx('blogs').insert({
          slug: blogSlug(r.slug ?? title, `post-${r.id}`), title, excerpt: T.text(r.excerpt), content_md: T.text(r.content) ?? '',
          author_id: userId(r.author_id), status: published ? 'published' : 'draft', published_at: published ? (T.date(r.date) ?? created ?? new Date()) : null,
          legacy_id: Number(r.id), created_at: created ?? undefined,
        }).returning('id');
        const cover = await media(r.image, 'cover');
        if (cover) await trx('blogs').where({ id: b.id }).update({ cover_media_id: cover });
        count('blogs');
      }

      log('Success stories…');
      for (const r of await rows('success_stories')) {
        const rating = Math.round(Number(r.rating));
        const [s] = await trx('success_stories').insert({
          name: T.text(r.name) ?? 'Student', title: T.text(r.title), body: T.text(r.content ?? r.body) ?? '',
          rating: rating >= 1 && rating <= 5 ? rating : null, is_active: r.is_active == null || T.bool(r.is_active), sort_order: Number(r.sort_order) || 0,
          created_at: T.date(r.created_at) ?? undefined,
        }).returning('id');
        const photo = await media(r.photo_path, 'story');
        if (photo) await trx('success_stories').where({ id: s.id }).update({ photo_media_id: photo });
        count('success_stories');
      }

      log('Settings…');
      for (const r of await rows('site_settings')) {
        const key = T.text(r.key); const value = T.settingValue(r.value);
        if (!key || value == null) continue;
        await trx('settings').insert({ key, value: JSON.stringify(value) }).onConflict('key').merge();
        count('settings');
      }

      // ── Careers ──────────────────────────────────────────────────────────────
      log('Internships and positions…');
      /** @type {Map<number, number>} */ const internships = new Map();
      for (const r of await rows('internships')) {
        const [i] = await trx('internships').insert({
          title: T.text(r.title) ?? `Internship ${r.id}`, description: T.text(r.description), duration: T.text(r.duration),
          skills: T.list(r.skills_covered), category: r.category === 'teaching' ? 'teaching' : 'industrial',
          external_form_url: T.text(r.google_form_link), is_active: r.is_active == null || T.bool(r.is_active),
          created_at: T.date(r.created_at) ?? undefined,
        }).returning('id');
        internships.set(Number(r.id), i.id); count('internships');
      }
      let resumesMissing = 0;
      /** Old résumé value → private media id, or a note for the cover letter when it is a link. @param {unknown} v */
      async function resume(v) {
        const ref = T.text(v);
        if (!ref) return { mediaId: null, note: null };
        if (/^https?:\/\//i.test(ref)) return { mediaId: null, note: `Résumé link: ${ref}` };
        const name = ref.replace(/\\/g, '/').replace(/^\/+/, '');
        const src = files ? path.resolve(files.dir, name) : null;
        if (src && files && !src.startsWith(path.resolve(files.dir) + path.sep)) { resumesMissing++; return { mediaId: null, note: null }; }
        const info = src ? await stat(src).catch(() => null) : null;
        if (!files || !src || !info?.isFile() || !name.toLowerCase().endsWith('.pdf')) { resumesMissing++; return { mediaId: null, note: null }; }
        const key = `private/legacy/resume/${name.replace(/[^\w.\-/]/g, '_')}`;
        if (!dryRun) {
          const dest = path.join(files.uploadDir, key);
          await mkdir(path.dirname(dest), { recursive: true });
          await copyFile(src, dest);
        }
        const [m] = await trx('media').insert({ storage_key: key, url: '', mime: 'application/pdf', size: info.size, is_private: true })
          .onConflict('storage_key').merge(['size']).returning('id');
        count('media');
        return { mediaId: m.id, note: null };
      }
      const withNote = (/** @type {unknown} */ letter, /** @type {string | null} */ note) => [T.text(letter), note].filter(Boolean).join('\n\n') || null;
      for (const r of await rows('internship_applications')) {
        const cv = await resume(r.resume);
        await trx('internship_applications').insert({
          internship_id: internships.get(Number(r.internship_id)) ?? null, user_id: userId(r.user_id),
          name: T.text(r.name) ?? 'Applicant', email: String(r.email ?? '').trim().toLowerCase() || 'unknown@invalid', phone: T.text(r.phone),
          college: T.text(r.college), year: T.text(r.year), skills: T.text(r.skills), github: T.text(r.github), linkedin: T.text(r.linkedin),
          cover_letter: withNote(r.cover_letter, cv.note), resume_media_id: cv.mediaId,
          status: T.applicationStatus(r.status), created_at: T.date(r.applied_at) ?? undefined,
        });
        count('internship_applications');
      }
      /** @type {Map<number, number>} */ const positions = new Map();
      for (const r of await rows('trainer_positions')) {
        const extra = [['Growth', r.growth_opportunities], ['Requirements', r.requirement_details]].filter(([, v]) => T.text(v)).map(([k, v]) => `${k}:\n${T.text(v)}`);
        const [p] = await trx('trainer_positions').insert({
          title: T.text(r.title) ?? `Position ${r.id}`, description: [T.text(r.description), ...extra].filter(Boolean).join('\n\n') || null,
          expertise_required: T.text(r.expertise_required), min_experience: r.minimum_experience == null ? null : Number(r.minimum_experience),
          location: T.text(r.location), employment_type: T.text(r.employment_type), stipend_info: T.text(r.stipend_info),
          application_url: T.text(r.application_link), is_active: r.is_active == null || T.bool(r.is_active),
          created_at: T.date(r.created_at) ?? undefined,
        }).returning('id');
        positions.set(Number(r.id), p.id); count('trainer_positions');
      }
      for (const r of await rows('trainer_applications')) {
        const cv = await resume(r.resume);
        await trx('trainer_applications').insert({
          position_id: positions.get(Number(r.position_id)) ?? null,
          name: T.text(r.name) ?? 'Applicant', email: String(r.email ?? '').trim().toLowerCase() || 'unknown@invalid', phone: T.text(r.phone),
          experience_years: r.experience_years == null ? null : Number(r.experience_years), education: T.text(r.education),
          expertise: T.text(r.expertise), portfolio_url: T.text(r.portfolio_url), status: T.applicationStatus(r.status),
          cover_letter: withNote(r.cover_letter, cv.note), resume_media_id: cv.mediaId,
          created_at: T.date(r.applied_at) ?? undefined,
        });
        count('trainer_applications');
      }
      if (resumesMissing) warn(`${resumesMissing} applications point at résumé files that ${files ? `aren't PDFs in ${files.dir}` : 'were not copied (pass --files with the old upload folder)'}; they are imported without the file.`);

      log('Messages and subscribers…');
      for (const r of await rows('contact_messages')) {
        await trx('contact_messages').insert({
          name: T.text(r.name) ?? 'Visitor', email: String(r.email ?? '').trim().toLowerCase() || 'unknown@invalid', phone: T.text(r.phone),
          subject: T.text(r.subject), message: T.text(r.message) ?? '', status: 'read', created_at: T.date(r.created_at) ?? undefined,
        });
        count('contact_messages');
      }
      for (const r of await rows('newsletter_subscribers')) {
        const email = String(r.email ?? '').trim().toLowerCase();
        if (!email.includes('@')) { skip('subscribers without a valid email'); continue; }
        const active = r.is_active == null || T.bool(r.is_active);
        const ins = await trx('newsletter_subscribers').insert({
          email, status: active ? 'confirmed' : 'unsubscribed', subscribed_at: T.date(r.subscribed_at) ?? undefined, unsubscribed_at: active ? null : new Date(),
        }).onConflict('email').ignore().returning('id');
        if (ins.length) count('newsletter_subscribers'); else skip('duplicate subscribers');
      }

      if (dryRun) throw DRY;
    });
  } catch (err) {
    if (err !== DRY) throw err;
  }
  return report;
}
