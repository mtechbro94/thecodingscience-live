import bcrypt from 'bcryptjs';

/**
 * Development/staging seed data. Idempotent: re-running it never duplicates rows.
 * Production data comes from the MySQL ETL (scripts/etl-mysql-to-pg), not from here.
 * @param {import('knex').Knex} knex
 */
export async function seed(knex) {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed demo accounts in production');
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'change-me';

  const [admin] = await knex('users')
    .insert({ email, name: 'Site Admin', role: 'admin', password_hash: await bcrypt.hash(password, 12) })
    .onConflict('email').merge(['role'])
    .returning('id');

  const [trainer] = await knex('users')
    .insert({ email: 'trainer@example.com', name: 'Demo Trainer', role: 'trainer', password_hash: await bcrypt.hash('trainer-demo', 12) })
    .onConflict('email').merge(['role'])
    .returning('id');
  await knex('trainer_profiles')
    .insert({ user_id: trainer.id, education: 'M.Tech, Computer Science', expertise: ['Python', 'Web Development'], experience_years: 6, is_approved: true })
    .onConflict('user_id').ignore();

  await knex('courses').where({ slug: 'ae-101-ai-and-digital-essentials' }).whereNull('next_batch_at').update({
    next_batch_at: knex.raw("(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '16 days 19 hours') AT TIME ZONE 'Asia/Kolkata'"),
  });

  const DEFAULT_COURSE_FAQ = [
    'Are classes live or pre-recorded?\nAll cohorts run live with a mentor, and every session recording is added to your dashboard for revision.',
    'Will I receive a certificate?\nYes. Learners who complete the course and project work receive a verifiable completion certificate.',
    'Can I attend a free demo before enrolling?\nYes. Use the "Book a free demo class" form on any course page and our team will schedule a session for you.',
  ].join('\n\n');
  await knex('courses').where({ status: 'published' }).whereNull('faq_md').update({ faq_md: DEFAULT_COURSE_FAQ });

  const ids = Object.fromEntries((await knex('courses').select('id', 'slug', 'schedule', 'mode')).map((r) => [r.slug, r]));

  // Open upcoming batches for featured & core dev courses so batch selection and checkout work out of the box.
  const BATCH_SLUGS = [
    'ae-101-ai-and-digital-essentials',
    'ae-104-web-development-with-ai',
    'ai-201-python-programming-with-ai',
    'ai-205-machine-learning-with-python',
    'aa-303-llm-engineering-and-rag',
    'aa-304-agentic-ai-engineering',
  ];
  for (const [idx, slug] of BATCH_SLUGS.entries()) {
    const c = ids[slug];
    if (!c) continue;
    if (!(await knex('course_batches').where({ course_id: c.id }).first())) {
      const [batch] = await knex('course_batches').insert({
        course_id: c.id,
        name: 'Upcoming Live Cohort',
        starts_at: knex.raw(`(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '${10 + idx * 2} days 19 hours') AT TIME ZONE 'Asia/Kolkata'`),
        schedule: c.schedule || 'Mon, Wed, Fri · 7:00 PM IST',
        mode: c.mode || 'online',
        seats: 20,
        status: 'open',
      }).returning('id');
      await knex('class_sessions').insert({
        batch_id: batch.id,
        title: 'Orientation & Setup Session',
        starts_at: knex.raw(`(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '${10 + idx * 2} days 19 hours') AT TIME ZONE 'Asia/Kolkata'`),
        duration_min: 90,
      });
    }
  }

  // Programmes (career tracks) come from 02_programmes.js.
  // Seed sample combo bundles using published courses when none exist yet.
  if (!(await knex('combo_programs').first('id'))) {
    const combos = [
      {
        slug: 'python-and-data-science-bundle',
        name: 'Python + Data Analytics Bundle',
        description: 'Pair Intermediate Python Software Engineering with SQL, Pandas & GenAI Data Analytics.',
        price_paise: 1499900,
        original_price_paise: 1799800,
        badge: 'Save ₹3,000',
        status: 'published',
        sort_order: 1,
        courseSlugs: ['ai-201-python-programming-with-ai', 'ai-204-data-analytics-with-genai'],
      },
      {
        slug: 'ai-foundations-and-prompting-bundle',
        name: 'Data Science + Generative AI Explorer Bundle',
        description: 'Explore data literacy, beginner ML classification and responsible Generative AI creation together.',
        price_paise: 849900,
        original_price_paise: 999800,
        badge: 'Popular',
        status: 'published',
        sort_order: 2,
        courseSlugs: ['ae-105-data-science-for-beginners', 'ae-106-generative-ai-tools-and-prompt-engineering'],
      },
    ];
    for (const combo of combos) {
      const matchedIds = combo.courseSlugs.map((s) => ids[s]?.id).filter(Boolean);
      if (!matchedIds.length) continue;
      const { courseSlugs: _cs, ...row } = combo;
      const [inserted] = await knex('combo_programs').insert(row).onConflict('slug').ignore().returning('id');
      const programId = inserted?.id ?? (await knex('combo_programs').where({ slug: combo.slug }).first('id'))?.id;
      if (programId) {
        await knex('combo_program_courses')
          .insert(matchedIds.map((course_id, position) => ({ program_id: programId, course_id, position: position + 1 })))
          .onConflict(['program_id', 'course_id']).ignore();
      }
    }
  }

  // Seed teaching and industrial internships when none exist yet.
  if (!(await knex('internships').first('id'))) {
    await knex('internships').insert([
      {
        title: 'AI & Full-Stack Engineering Intern',
        description: 'Work alongside our engineering team on real Python, FastAPI, React and LLM tooling projects, with weekly code reviews and mentorship.',
        duration: '8 weeks · Remote / Srinagar',
        skills: ['Python', 'JavaScript', 'React', 'Git', 'REST APIs'],
        category: 'industrial',
        is_active: true,
      },
      {
        title: 'Python & Coding Teaching Intern',
        description: 'Support beginner live batches, help students debug exercises during lab hours, and co-host doubt-clearing sessions.',
        duration: '8 weeks · Hybrid (J&K)',
        skills: ['Python', 'CS Fundamentals', 'Mentoring', 'Communication'],
        category: 'teaching',
        is_active: true,
      },
    ]);
  }

  const blogPosts = [
    {
      slug: 'why-learn-python-first',
      title: 'Why learn Python first?',
      excerpt: 'A short case for Python as a first language.',
      content_md: 'Python reads like English, has a huge ecosystem and is used from web to AI.',
    },
    {
      slug: 'choosing-ai-explorers-innovators-or-architects',
      title: 'How to choose between AI Explorers, AI Innovators and AI Architects',
      excerpt: 'A quick guide to picking the right starting stage based on your current coding background.',
      content_md: 'If you are new to programming (Class 6+ or first-time learner), start with **AI Explorers** (6 beginner courses · 192 hours) covering digital essentials, Scratch, Python, Web, Data Science and GenAI. Already comfortable with Python basics? **AI Innovators** (6 intermediate courses · 288 hours) builds DSA, Full Stack web, SQL analytics, ML and GenAI app skills. Ready for production AI? **AI Architects** (6 advanced courses · 360 hours) trains Deep Learning, Vision, RAG, AI Agents, MLOps and AI Product Engineering.',
    },
    {
      slug: 'building-your-first-rag-assistant',
      title: 'What makes a Retrieval-Augmented Generation (RAG) app reliable?',
      excerpt: 'Chunking, citations and evaluation checks that turn an LLM demo into a dependable tool.',
      content_md: 'Calling an LLM API is easy; grounding it on your own documents without hallucinations takes disciplined retrieval. Start by measuring chunk boundaries, returning source citations with every answer, and testing against a small golden set of real user questions.',
    },
  ];
  for (const post of blogPosts) {
    await knex('blogs')
      .insert({ ...post, author_id: admin.id, status: 'published', published_at: knex.fn.now() })
      .onConflict('slug').ignore();
  }

  // Carried over from database/create_success_stories.sql.
  const stories = await knex('success_stories').count({ n: '*' }).first();
  if (!Number(stories?.n)) {
    await knex('success_stories').insert([
      { name: 'Ayesha Khan', title: 'Software Developer', body: 'The Coding Science helped me switch from a non-tech background to a full-time web developer in just a few months.', rating: 5, sort_order: 1 },
      { name: 'Rohit Sharma', title: 'Data Scientist', body: 'The projects and mentorship were exactly what I needed to crack my first Data Science internship.', rating: 5, sort_order: 2 },
      { name: 'Simran Gupta', title: 'AI Engineer', body: 'Live classes, doubt support and career guidance made the learning journey smooth and focused.', rating: 5, sort_order: 3 },
    ]);
  }

  await knex('coupons').insert({ code: 'WELCOME10', type: 'pct', value: 10 }).onConflict('code').ignore();
}
