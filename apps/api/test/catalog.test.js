import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { agentWithCsrf, app, closeAll, db, mailer } from './helpers.js';

afterAll(closeAll);

beforeAll(async () => {
  await db.raw('TRUNCATE users, courses, career_tracks, combo_programs, blogs, internships, trainer_positions, success_stories, contact_messages, newsletter_subscribers, rate_limits, sessions RESTART IDENTITY CASCADE');
  const [trainer] = await db('users').insert({ email: 'tr@x.com', name: 'Asha Trainer', role: 'trainer', password_hash: 'x' }).returning('id');
  await db('trainer_profiles').insert({ user_id: trainer.id, bio: 'Ten years of Python', expertise: ['Python'], is_approved: true });
  const [student] = await db('users').insert({ email: 's@x.com', name: 'Ravi', role: 'student' }).returning('id');
  const courses = await db('courses').insert([
    { slug: 'python-programming', title: 'Python Programming', summary: 'Learn Python', description_md: '## Intro\n\n<script>alert(1)</script>\n\n**bold** <img src=x onerror=alert(1)>', price_paise: 499900, level: 'beginner', status: 'published', featured: true, trainer_id: trainer.id, legacy_id: 7 },
    { slug: 'data-science', title: 'Data Science', summary: 'pandas and machine learning', price_paise: 999900, level: 'intermediate', status: 'published' },
    { slug: 'secret-draft', title: 'Draft Course', price_paise: 100, status: 'draft' },
  ]).returning(['id', 'slug']);
  const py = courses[0].id;
  await db('course_modules').insert({ course_id: py, position: 1, title: 'Basics', lessons: JSON.stringify(['Variables']) });
  await db('course_reviews').insert([{ course_id: py, user_id: student.id, rating: 4, body: 'Great', status: 'approved' }]);
  const [track] = await db('career_tracks').insert({ slug: 'dev-track', name: 'Developer Track', price_paise: 1, status: 'published' }).returning('id');
  await db('career_track_courses').insert([{ track_id: track.id, course_id: py, position: 1 }, { track_id: track.id, course_id: courses[2].id, position: 2 }]);
  const [combo] = await db('combo_programs').insert({ slug: 'combo', name: 'Combo', price_paise: 1, status: 'published' }).returning('id');
  await db('combo_program_courses').insert({ program_id: combo.id, course_id: courses[1].id });
  await db('blogs').insert([
    { slug: 'python-tips', title: 'Python tips', excerpt: 'Tips', content_md: 'Use **f-strings**', status: 'published', published_at: db.fn.now() },
    { slug: 'unpublished', title: 'Hidden', status: 'draft' },
  ]);
  await db('internships').insert([{ title: 'Teaching intern', category: 'teaching' }, { title: 'Web intern', category: 'industrial' }, { title: 'Old', is_active: false }]);
  await db('trainer_positions').insert({ title: 'Python trainer' });
});

describe('courses', () => {
  it('lists published courses with paging meta, filters and sorting', async () => {
    const res = await request(app).get('/api/v1/courses');
    expect(res.status).toBe(200);
    expect(res.body.meta).toMatchObject({ page: 1, total: 2 });
    expect(res.body.data.map((c) => c.slug)).not.toContain('secret-draft');
    expect(res.body.data[0]).toMatchObject({ slug: 'python-programming', rating: 4, review_count: 1 });
    expect(res.headers['cache-control']).toContain('s-maxage=300');

    const beginner = await request(app).get('/api/v1/courses?level=beginner');
    expect(beginner.body.data).toHaveLength(1);
    const byPrice = await request(app).get('/api/v1/courses?sort=-price');
    expect(byPrice.body.data[0].slug).toBe('data-science');
    const search = await request(app).get('/api/v1/courses?q=machine learning');
    expect(search.body.data.map((c) => c.slug)).toEqual(['data-science']);
    expect((await request(app).get('/api/v1/courses?level=expert')).status).toBe(422);
  });

  it('returns detail with modules, trainer and sanitised description HTML', async () => {
    const res = await request(app).get('/api/v1/courses/python-programming');
    expect(res.body.data.modules[0].title).toBe('Basics');
    expect(res.body.data.trainer).toMatchObject({ name: 'Asha Trainer', bio: 'Ten years of Python' });
    expect(res.body.data.description_html).toContain('<strong>bold</strong>');
    expect(res.body.data.description_html).not.toContain('<script');
    expect(res.body.data.description_html).not.toContain('onerror');
    expect(res.body.data.description_md).toBeUndefined();
    expect((await request(app).get('/api/v1/courses/secret-draft')).status).toBe(404);
  });

  it('returns marketing fields and the next open batch on cards', async () => {
    const [py] = await db('courses').where({ slug: 'python-programming' }).update({ original_price_paise: 799900, audience: ['Beginners'], preview_url: 'https://youtu.be/x' }).returning('id');
    const soon = new Date(Date.now() + 5 * 864e5);
    await db('course_batches').insert([
      { course_id: py.id, name: 'Past', starts_at: new Date(Date.now() - 864e5) },
      { course_id: py.id, name: 'Closed', starts_at: new Date(Date.now() + 864e5), status: 'closed' },
      { course_id: py.id, name: 'Next', starts_at: soon },
    ]);
    const card = (await request(app).get('/api/v1/courses?featured=true')).body.data[0];
    expect(card).toMatchObject({ original_price_paise: 799900 });
    expect(new Date(card.next_open_batch_at).getTime()).toBe(soon.getTime());
    const detail = (await request(app).get('/api/v1/courses/python-programming?x=marketing')).body.data;
    expect(detail).toMatchObject({ audience: ['Beginners'], preview_url: 'https://youtu.be/x' });
    await db('course_batches').where({ course_id: py.id }).del();
  });

  it('maps legacy numeric ids to slugs', async () => {
    const res = await request(app).get('/api/v1/courses/legacy/7');
    expect(res.body.data.slug).toBe('python-programming');
  });

  it('lists approved reviews', async () => {
    const res = await request(app).get('/api/v1/courses/python-programming/reviews');
    expect(res.body.data).toEqual([expect.objectContaining({ rating: 4, author: 'Ravi' })]);
  });
});

describe('tracks, combos, blogs, careers', () => {
  it('shows a track with only its published courses', async () => {
    const list = await request(app).get('/api/v1/tracks');
    expect(list.body.data[0]).toMatchObject({ slug: 'dev-track', course_count: 2 });
    const res = await request(app).get('/api/v1/tracks/dev-track');
    expect(res.body.data.courses.map((c) => c.slug)).toEqual(['python-programming']);
  });

  it('lists combos with their courses', async () => {
    const res = await request(app).get('/api/v1/combos');
    expect(res.body.data[0].courses).toEqual([expect.objectContaining({ slug: 'data-science' })]);
  });

  it('serves published blog posts only', async () => {
    const list = await request(app).get('/api/v1/blogs');
    expect(list.body.data.map((b) => b.slug)).toEqual(['python-tips']);
    const post = await request(app).get('/api/v1/blogs/python-tips');
    expect(post.body.data.content_html).toContain('<strong>f-strings</strong>');
    expect((await request(app).get('/api/v1/blogs/unpublished')).status).toBe(404);
  });

  it('filters internships by category and hides inactive ones', async () => {
    const all = await request(app).get('/api/v1/internships');
    expect(all.body.data).toHaveLength(2);
    const teaching = await request(app).get('/api/v1/internships?category=teaching');
    expect(teaching.body.data.map((i) => i.title)).toEqual(['Teaching intern']);
  });
});

describe('search + sitemap', () => {
  it('ranks courses, tracks and blogs together and tolerates typos', async () => {
    const res = await request(app).get('/api/v1/search?q=python');
    const types = res.body.data.map((r) => r.type);
    expect(types).toContain('course');
    expect(types).toContain('blog');
    expect(res.body.data[0].slug).toBe('python-programming');
    const typo = await request(app).get('/api/v1/search?q=pyton programing');
    expect(typo.body.data[0]?.slug).toBe('python-programming');
  });

  it('generates canonical sitemap.xml including trainer profiles and excluding drafts', async () => {
    await db('team_members').insert({ name: 'Mentor One', slug: 'mentor-one', specialization: 'AI', is_active: true });
    const res = await request(app).get('/sitemap.xml');
    expect(res.type).toBe('application/xml');
    expect(res.text).toContain('/courses/python-programming</loc>');
    expect(res.text).toContain('/trainers/mentor-one</loc>');
    expect(res.text).not.toContain('/hi/');
    expect(res.text).not.toContain('secret-draft');
  });
});

describe('course details', () => {
  it('returns outcomes, batch info and parsed FAQs, hiding past batch dates', async () => {
    await db('courses').where({ slug: 'python-programming' }).update({
      outcomes: ['Write Python scripts'], tools: ['VS Code'], mode: 'hybrid', schedule: 'Mon–Fri 7–9 PM', seats_left: 4,
      next_batch_at: new Date(Date.now() + 7 * 864e5), faq_md: 'Do I need a laptop?\nYes, any laptop works.\n\nIs there a certificate?\nYes.',
    });
    const res = await request(app).get('/api/v1/courses/python-programming');
    expect(res.body.data).toMatchObject({ outcomes: ['Write Python scripts'], tools: ['VS Code'], mode: 'hybrid', seats_left: 4, certificate: true });
    expect(res.body.data.faqs).toEqual([{ q: 'Do I need a laptop?', a: 'Yes, any laptop works.' }, { q: 'Is there a certificate?', a: 'Yes.' }]);
    expect(res.body.data.faq_md).toBeUndefined();
    expect(res.body.data.next_batch_at).toBeTruthy();
    await db('courses').where({ slug: 'python-programming' }).update({ next_batch_at: new Date(Date.now() - 864e5) });
    const past = await request(app).get('/api/v1/courses/python-programming?x=1');
    expect(past.body.data.next_batch_at).toBeNull();
  });
});

describe('public forms', () => {
  it('stores contact messages', async () => {
    const { agent, csrf } = await agentWithCsrf();
    const res = await agent.post('/api/v1/contact').set('X-CSRF-Token', csrf).send({ name: 'Zara', email: 'z@x.com', message: 'I want to know about batches' });
    expect(res.status).toBe(201);
    expect(await db('contact_messages').where({ email: 'z@x.com' }).first()).toBeTruthy();
    const bad = await agent.post('/api/v1/contact').set('X-CSRF-Token', csrf).send({ name: 'Z', email: 'nope', message: 'short' });
    expect(Object.keys(bad.body.error.fields).sort()).toEqual(['email', 'message', 'name']);
  });

  it('turns demo class requests into leads for the course', async () => {
    await db('rate_limits').del();
    const { agent, csrf } = await agentWithCsrf();
    const res = await agent.post('/api/v1/demo-requests').set('X-CSRF-Token', csrf)
      .send({ courseSlug: 'python-programming', name: 'Meera', email: 'meera@x.com', phone: '+91 98765 43210', preferredTime: 'Weekday evenings' });
    expect(res.status).toBe(201);
    const row = await db('leads').where({ email: 'meera@x.com' }).first();
    expect(row).toMatchObject({ source: 'demo_form', stage: 'new', preferred_time: 'Weekday evenings' });
    const draft = await agent.post('/api/v1/demo-requests').set('X-CSRF-Token', csrf).send({ courseSlug: 'secret-draft', name: 'Meera', email: 'meera@x.com', phone: '9876543210' });
    expect(draft.status).toBe(404);
    await db('rate_limits').del();
  });

  it('runs newsletter double opt-in', async () => {
    mailer.sent.length = 0;
    const { agent, csrf } = await agentWithCsrf();
    await agent.post('/api/v1/newsletter').set('X-CSRF-Token', csrf).send({ email: 'news@x.com' });
    expect((await db('newsletter_subscribers').where({ email: 'news@x.com' }).first()).status).toBe('pending');
    const token = decodeURIComponent(mailer.sent[0]?.text.match(/token=(\S+)/)?.[1] ?? '');
    const res = await agent.post('/api/v1/newsletter/confirm').set('X-CSRF-Token', csrf).send({ token });
    expect(res.body.data.confirmed).toBe(true);
    expect((await db('newsletter_subscribers').where({ email: 'news@x.com' }).first()).status).toBe('confirmed');
  });

  it('accepts internship and trainer applications', async () => {
    const { agent, csrf } = await agentWithCsrf();
    const internship = await db('internships').where({ title: 'Web intern' }).first();
    const a = await agent.post(`/api/v1/internships/${internship.id}/applications`).set('X-CSRF-Token', csrf)
      .send({ name: 'Ali', email: 'ali@x.com', github: 'https://github.com/ali' });
    expect(a.status).toBe(201);
    const position = await db('trainer_positions').first();
    const t = await agent.post(`/api/v1/careers/positions/${position.id}/applications`).set('X-CSRF-Token', csrf)
      .send({ name: 'Meera', email: 'm@x.com', experienceYears: '5' });
    expect(t.status).toBe(201);
    expect((await db('trainer_applications').first()).experience_years).toBe(5);
    const inactive = await db('internships').where({ title: 'Old' }).first();
    expect((await agent.post(`/api/v1/internships/${inactive.id}/applications`).set('X-CSRF-Token', csrf).send({ name: 'Ali', email: 'ali@x.com' })).status).toBe(404);
  });
});
