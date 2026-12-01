import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import * as T from '../src/etl/transform.js';
import { importLegacy } from '../src/etl/legacy.js';
import { closeAll, db, resetAll } from './helpers.js';

afterAll(closeAll);

describe('legacy transforms', () => {
  it('converts money, dates and lists', () => {
    expect(T.paise('4999.00')).toBe(499900);
    expect(T.paise(null)).toBe(0);
    expect(T.date('2024-01-15 10:30:00')?.toISOString()).toBe('2024-01-15T05:00:00.000Z');
    expect(T.date('0000-00-00 00:00:00')).toBeNull();
    expect(T.list('HTML, CSS,  JS')).toEqual(['HTML', 'CSS', 'JS']);
    expect(T.list('["React","Node"]')).toEqual(['React', 'Node']);
    expect(T.list('- one\n- two', /\r?\n/)).toEqual(['one', 'two']);
    expect(T.level('Beginner to Advanced')).toBe('beginner');
    expect(T.level(null)).toBe('all');
  });

  it('parses the curriculum shapes the old admin produced', () => {
    expect(T.curriculum('[{"title":"Basics","topics":["Variables","Loops"]}]')).toEqual([{ title: 'Basics', lessons: [{ title: 'Variables' }, { title: 'Loops' }] }]);
    expect(T.curriculum('{"Week 1":["Intro"],"Week 2":"A, B"}')).toEqual([{ title: 'Week 1', lessons: [{ title: 'Intro' }] }, { title: 'Week 2', lessons: [{ title: 'A' }, { title: 'B' }] }]);
    expect(T.curriculum('["HTML","CSS"]')).toEqual([{ title: 'HTML', lessons: [] }, { title: 'CSS', lessons: [] }]);
    expect(T.curriculum('Intro\nSetup')).toEqual([{ title: 'Curriculum', lessons: [{ title: 'Intro' }, { title: 'Setup' }] }]);
    expect(T.curriculum('')).toEqual([]);
  });

  it('maps users: students lose passwords, staff keep bcrypt', () => {
    const s = T.user({ id: 1, email: ' Ana@Example.com ', name: 'Ana', password_hash: '$2y$10$abc', role: 'student', is_active: 1, gmail_id: 'g1' });
    expect(s.row).toMatchObject({ email: 'ana@example.com', password_hash: null, google_sub: 'g1', status: 'active', legacy_id: 1 });
    const t = T.user({ id: 2, email: 't@x.com', name: 'T', password_hash: '$2y$10$abc', role: 'trainer', is_active: 0, expertise: 'Python, ML', experience: '5', is_approved: 1 });
    expect(t.row).toMatchObject({ password_hash: '$2y$10$abc', status: 'deactivated' });
    expect(t.trainer).toMatchObject({ expertise: ['Python', 'ML'], experience_years: 5, is_approved: true });
    expect(T.user({ id: 3, email: 'a@x.com', role: 'admin', password_hash: '' }).row.password_hash).toBe('!reset-required');
  });

  it('splits a legacy enrollment into order, payment and enrollment', () => {
    const paid = T.enrollment({ id: 9, status: 'completed', payment_method: 'UPI', amount_paid: '999.00', utr: '123456789012', enrolled_at: '2024-02-01 09:00:00', verified_at: '2024-02-01 12:00:00' }, { coursePaise: 150000 });
    expect(paid.order).toMatchObject({ status: 'paid', subtotal_paise: 99900, total_paise: 99900 });
    expect(paid.payment).toMatchObject({ method: 'upi', status: 'verified', utr: '123456789012', amount_paise: 99900 });
    expect(paid.enrollment).toMatchObject({ status: 'active' });
    const pending = T.enrollment({ id: 10, status: 'pending', payment_method: 'razorpay', razorpay_order_id: 'order_1' }, { coursePaise: 150000 });
    expect(pending.order).toMatchObject({ status: 'pending', total_paise: 150000 });
    expect(pending.payment).toMatchObject({ method: 'razorpay', status: 'created', provider_order_id: 'order_1' });
    expect(pending.enrollment).toBeNull();
    expect(T.enrollment({ id: 11, status: 'refunded', payment_method: 'razorpay', razorpay_payment_id: 'pay_1' }, { coursePaise: 100 }).enrollment).toMatchObject({ status: 'revoked' });
  });

  it('maps coupons and image references', () => {
    expect(T.coupon({ code: 'diwali', discount_type: 'percentage', discount_value: '20.00', min_purchase: '500' })).toMatchObject({ code: 'DIWALI', type: 'pct', value: 20, min_purchase_paise: 50000 });
    expect(T.coupon({ code: 'FLAT', discount_type: 'fixed', discount_value: '250.50' })).toMatchObject({ type: 'fixed', value: 25050 });
    expect(T.imageRef('assets/images/fsd.jpg')).toEqual({ name: 'fsd.jpg', path: 'fsd.jpg', mime: 'image/jpeg' });
    expect(T.imageRef('profiles/me.PNG')).toMatchObject({ path: 'profiles/me.PNG', mime: 'image/png' });
    expect(T.imageRef('https://cdn.example.com/x.jpg')).toBeNull();
  });
});

/** In-memory stand-in for the MySQL connection. @param {Record<string, any[]>} data */
const memorySource = (data) => ({ tables: async () => new Set(Object.keys(data)), rows: async (/** @type {string} */ t) => data[t] ?? [] });

const LEGACY = {
  users: [
    { id: 1, email: 'admin@old.com', name: 'Old Admin', password_hash: '$2y$10$abcdefghijklmnopqrstuv', role: 'admin', is_active: 1 },
    { id: 2, email: 'trainer@old.com', name: 'Tara', password_hash: '$2y$10$abcdefghijklmnopqrstuv', role: 'trainer', is_active: 1, expertise: 'Python', experience: 4, bio: 'Hi', is_approved: 1, profile_image: 'profiles/tara.png' },
    { id: 3, email: 'stu@gmail.com', name: 'Stu', password_hash: 'x', role: 'student', is_active: 1, gmail_id: 'g-stu' },
    { id: 4, email: 'STU@gmail.com', name: 'Stu dup', password_hash: 'x', role: 'student' },
  ],
  courses: [
    { id: 7, name: 'Python Programming', summary: 'Learn Python', description: 'Long', duration: '2 months', price: '4999.00', level: 'Beginner', image: 'pp.jpg', curriculum: '[{"title":"Basics","topics":["Vars"]}]', trainer_id: 2 },
    { id: 8, name: 'Python Programming', price: '999', level: null, curriculum: null, trainer_id: 99 },
  ],
  enrollments: [
    { id: 1, user_id: 3, course_id: 7, status: 'completed', payment_method: 'upi', amount_paid: '4999.00', utr: '111122223333', enrolled_at: '2024-03-01 10:00:00' },
    { id: 2, user_id: 4, course_id: 7, status: 'completed', payment_method: 'upi', amount_paid: '4999.00', utr: '111122223333' },
    { id: 3, user_id: 3, course_id: 8, status: 'pending', payment_method: 'upi', utr: '999988887777' },
    { id: 4, user_id: 55, course_id: 7, status: 'completed' },
  ],
  course_reviews: [{ id: 1, course_id: 7, user_id: 3, rating: 5, review_text: 'Great', is_approved: 1 }],
  coupons: [{ id: 1, code: 'welcome', discount_type: 'percentage', discount_value: '10', used_count: 3 }],
  career_tracks: [{ id: 1, name: 'Data Science Track', price: '9999', original_price: '14999', outcomes: 'Job ready\nPortfolio', is_active: 1 }],
  career_track_courses: [{ track_id: 1, course_id: 7, sort_order: 1, is_required: 1 }, { track_id: 1, course_id: 404 }],
  combo_programs: [{ id: 1, name: 'Web Combo', slug: 'web-combo', price: '7999', original_price: '9999', is_active: 0 }],
  combo_program_courses: [{ program_id: 1, course_id: 8, sort_order: 0 }],
  blogs: [{ id: 5, title: 'Hello', slug: 'hello', excerpt: 'Hi', content: '# Hello', author: 'Tara', author_id: 2, is_published: 1, created_at: '2023-05-01 08:00:00' }],
  success_stories: [{ id: 1, name: 'Ayesha', title: 'Dev', content: 'Loved it', rating: 5, is_active: 1 }],
  site_settings: [{ key: 'contact_email', value: 'hi@old.com' }, { key: 'socials', value: '{"x":"@tcs"}' }],
  internships: [{ id: 3, title: 'Web Intern', skills_covered: 'HTML, CSS', category: 'teaching', google_form_link: '', is_active: 1 }],
  internship_applications: [{ id: 1, internship_id: 3, internship_role: 'Web Intern', name: 'Ali', email: 'Ali@x.com', phone: '1', resume: 'uploads/ali.pdf', status: 'accepted', applied_at: '2024-01-01 00:00:00' }],
  trainer_positions: [{ id: 2, title: 'Python Trainer', minimum_experience: 2, employment_type: 'Part-time', growth_opportunities: 'Lead batches', application_link: null, is_active: 1 }],
  trainer_applications: [{ id: 1, position_id: 2, name: 'Bo', email: 'bo@x.com', phone: '2', status: 'pending', cover_letter: 'I love teaching', resume: 'https://drive.example.com/bo.pdf' }, { id: 2, position_id: 2, name: 'Cy', email: 'cy@x.com', resume: '../../etc/passwd.pdf' }],
  contact_messages: [{ id: 1, name: 'Q', email: 'q@x.com', message: 'Hello?' }],
  newsletter_subscribers: [{ id: 1, email: 'n@x.com', is_active: 1 }, { id: 2, email: 'gone@x.com', is_active: 0 }],
  unclaimed_payments: [{ id: 1, utr: '555566667777', amount: '100.00', sender: 'X' }],
};

describe('importLegacy', () => {
  beforeEach(resetAll);

  it('imports everything with mapped ids and a report', async () => {
    const imgDir = await mkdtemp(path.join(tmpdir(), 'tcs-legacy-img-'));
    const uploadDir = await mkdtemp(path.join(tmpdir(), 'tcs-legacy-up-'));
    await writeFile(path.join(imgDir, 'pp.jpg'), 'jpeg-bytes');
    const fileDir = await mkdtemp(path.join(tmpdir(), 'tcs-legacy-files-'));
    await mkdir(path.join(fileDir, 'uploads'));
    await writeFile(path.join(fileDir, 'uploads', 'ali.pdf'), '%PDF-1.4');
    const report = await importLegacy({ source: memorySource(LEGACY), db, images: { dir: imgDir, uploadDir, publicUrl: (k) => `http://api.test/media/${k}` }, files: { dir: fileDir, uploadDir } });

    expect(report.counts).toMatchObject({ users: 3, courses: 2, orders: 3, payments: 3, enrollments: 1, course_reviews: 1, coupons: 1, blogs: 1, media: 2 });
    expect(report.skipped['enrollments with a missing user or course']).toBe(1);
    expect(report.skipped['duplicate enrollments']).toBe(1); // legacy users 3 and 4 merged by email
    expect(report.warnings.join('\n')).toMatch(/Duplicate email stu@gmail.com/);
    expect(report.warnings.join('\n')).toMatch(/UTR 111122223333 was used on more than one/);
    expect(report.warnings.join('\n')).toMatch(/profiles\/tara.png is missing/);
    expect(report.warnings.join('\n')).toMatch(/1 applications point at résumé files/);
    const ali = await db('internship_applications as a').join('media as m', 'm.id', 'a.resume_media_id').first('m.is_private', 'm.storage_key');
    expect(ali).toMatchObject({ is_private: true, storage_key: 'private/legacy/resume/uploads/ali.pdf' });
    const bo = await db('trainer_applications').where({ name: 'Bo' }).first('cover_letter');
    expect(bo.cover_letter).toBe('I love teaching\n\nRésumé link: https://drive.example.com/bo.pdf');

    const courses = await db('courses').orderBy('legacy_id').select('slug', 'price_paise', 'level', 'trainer_id', 'cover_media_id', 'status');
    expect(courses.map((c) => c.slug)).toEqual(['python-programming', 'python-programming-2']);
    expect(courses[0]).toMatchObject({ price_paise: 499900, level: 'beginner', status: 'published' });
    expect(courses[0].trainer_id).not.toBeNull();
    expect(courses[0].cover_media_id).not.toBeNull();
    expect(courses[1].trainer_id).toBeNull();
    expect(await db('course_modules').count({ n: '*' }).first()).toMatchObject({ n: 1 });

    const stu = await db('users').where({ email: 'stu@gmail.com' }).first();
    expect(stu).toMatchObject({ password_hash: null, google_sub: 'g-stu', legacy_id: 3 });
    expect(await db('trainer_profiles').count({ n: '*' }).first()).toMatchObject({ n: 1 });
    const pays = await db('payments').orderBy('id').select('status', 'utr');
    expect(pays).toEqual([{ status: 'verified', utr: '111122223333' }, { status: 'verified', utr: null }, { status: 'submitted', utr: '999988887777' }]);
    expect(await db('enrollments').where({ user_id: stu.id }).count({ n: '*' }).first()).toMatchObject({ n: 1 });
    expect(await db('career_track_courses').count({ n: '*' }).first()).toMatchObject({ n: 1 });
    expect(await db('combo_programs').first('status')).toMatchObject({ status: 'archived' });
    expect(await db('blogs').first('status', 'content_md', 'legacy_id')).toMatchObject({ status: 'published', content_md: '# Hello', legacy_id: 5 });
    expect((await db('settings').where({ key: 'socials' }).first()).value).toEqual({ x: '@tcs' });
    expect(await db('internship_applications').first('status', 'email')).toMatchObject({ status: 'accepted', email: 'ali@x.com' });
    expect((await db('trainer_positions').first('description')).description).toContain('Lead batches');
    expect(await db('newsletter_subscribers').orderBy('id').pluck('status')).toEqual(['confirmed', 'unsubscribed']);
  });

  it('dry run writes nothing, and a second import needs --reset', async () => {
    const dry = await importLegacy({ source: memorySource(LEGACY), db, dryRun: true });
    expect(dry.counts.courses).toBe(2);
    expect(await db('courses').count({ n: '*' }).first()).toMatchObject({ n: 0 });

    await importLegacy({ source: memorySource(LEGACY), db });
    await expect(importLegacy({ source: memorySource(LEGACY), db })).rejects.toThrow(/--reset/);
    const again = await importLegacy({ source: memorySource(LEGACY), db, reset: true });
    expect(again.counts.courses).toBe(2);
    expect(again.counts.users ?? 0).toBe(0); // users matched by email, not duplicated
    expect(await db('courses').count({ n: '*' }).first()).toMatchObject({ n: 2 });
  });

  it('copes with missing legacy tables', async () => {
    const report = await importLegacy({ source: memorySource({ users: LEGACY.users }), db });
    expect(report.counts.users).toBe(3);
    expect(report.warnings.some((w) => w.includes('Legacy table courses not found'))).toBe(true);
  });
});
