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

  const courses = [
    { slug: 'full-stack-development', title: 'Full Stack Development', summary: 'HTML, CSS, JavaScript, React and Node.js with real projects.', level: 'beginner', duration: '6 months', price_paise: 1499900, featured: false },
    { slug: 'python-programming', title: 'Python Programming', summary: 'Python from zero to confident, with problem solving and projects.', level: 'beginner', duration: '2 months', price_paise: 499900, featured: false },
    { slug: 'data-science', title: 'Data Science', summary: 'Statistics, pandas, visualisation and machine learning foundations.', level: 'intermediate', duration: '4 months', price_paise: 1199900, featured: false },
  ];
  for (const c of courses) {
    await knex('courses')
      .insert({ ...c, description_md: `## About this course\n\n${c.summary}`, status: 'published', trainer_id: trainer.id })
      .onConflict('slug').ignore();
  }
  // Example course-page details so the richer layout shows in dev; only fills a course that has none yet.
  const COURSE_DETAILS = {
    'python-programming': {
      outcomes: ['Write clean Python from scratch', 'Solve problems with data structures', 'Work with files, APIs and databases', 'Build and share two portfolio projects'],
      prerequisites: ['Basic computer skills', 'A laptop with internet'],
      tools: ['Python', 'VS Code', 'Git', 'Jupyter'],
      projects: ['Expense tracker', 'Weather dashboard using a public API'],
      audience: ['Students and graduates starting out in tech', 'Working professionals moving into software or data', 'Anyone who wants to automate everyday tasks'],
      schedule: 'Mon–Fri, 7–9 PM IST',
      seats_left: 12,
      original_price_paise: 799900,
      faq_md: 'Do I need prior coding experience?\nNo. We start from the basics.\n\nWhat if I miss a class?\nEvery class is recorded and added to your dashboard.',
    },
    'full-stack-development': {
      outcomes: ['Build responsive UIs with HTML, CSS, Tailwind and React', 'Design REST APIs with Node.js, Express and PostgreSQL', 'Implement authentication, validation and deployment workflows', 'Ship two full-stack web applications'],
      prerequisites: ['Basic computer familiarity', 'Comfort typing and browsing the web'],
      tools: ['HTML & CSS', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Git'],
      projects: ['Interactive portfolio and task manager', 'Full-stack course & booking web application'],
      audience: ['Beginners aiming for web developer roles', 'College students building real-world projects', 'Self-learners looking for structured mentorship'],
      schedule: 'Mon, Wed, Fri, 7–9 PM IST',
      seats_left: 15,
      original_price_paise: 2499900,
      faq_md: 'Do I need to know JavaScript beforehand?\nNo. We cover JavaScript from fundamentals before moving to React and Node.js.\n\nWill I build real projects?\nYes, every module ends with a hands-on assignment and a capstone app.',
    },
    'data-science': {
      outcomes: ['Clean, transform and explore datasets with pandas and NumPy', 'Build clear data visualisations and dashboards', 'Train and evaluate regression and classification models', 'Present an end-to-end data science case study'],
      prerequisites: ['Basic Python syntax', 'High-school mathematics'],
      tools: ['Python', 'NumPy', 'pandas', 'Matplotlib', 'scikit-learn', 'Jupyter'],
      projects: ['Exploratory analysis on a public dataset', 'Customer churn prediction model'],
      audience: ['Students and graduates moving into analytics or ML', 'Python learners ready to work with real data', 'Professionals using data for decision-making'],
      schedule: 'Tue, Thu, Sat, 7–9 PM IST',
      seats_left: 14,
      original_price_paise: 1699900,
      faq_md: 'Is advanced math required?\nNo. We teach the necessary statistics and probability intuition alongside code.\n\nWhat tools are used?\nPython, Jupyter notebooks, pandas, Matplotlib and scikit-learn.',
    },
  };

  for (const [slug, d] of Object.entries(COURSE_DETAILS)) {
    await knex('courses').where({ slug }).whereRaw('cardinality(outcomes) = 0').update({ outcomes: d.outcomes });
    await knex('courses').where({ slug }).whereRaw('cardinality(prerequisites) = 0').update({ prerequisites: d.prerequisites });
    await knex('courses').where({ slug }).whereRaw('cardinality(tools) = 0').update({ tools: d.tools });
    await knex('courses').where({ slug }).whereRaw('cardinality(projects) = 0').update({ projects: d.projects });
    await knex('courses').where({ slug }).whereRaw('cardinality(audience) = 0').update({ audience: d.audience });
    await knex('courses').where({ slug }).whereNull('schedule').update({ schedule: d.schedule });
    await knex('courses').where({ slug }).whereNull('seats_left').update({ seats_left: d.seats_left });
    await knex('courses').where({ slug }).whereNull('original_price_paise').update({ original_price_paise: d.original_price_paise });
    await knex('courses').where({ slug }).whereNull('faq_md').update({ faq_md: d.faq_md });
  }
  await knex('courses').where({ slug: 'python-programming' }).whereNull('next_batch_at').update({
    next_batch_at: knex.raw("(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '16 days 19 hours') AT TIME ZONE 'Asia/Kolkata'"),
  });

  const DEFAULT_COURSE_FAQ = [
    'Are classes live or pre-recorded?\nAll cohorts run live with a mentor, and every session recording is added to your dashboard for revision.',
    'Will I receive a certificate?\nYes. Learners who complete the course and project work receive a verifiable completion certificate.',
    'Can I attend a free demo before enrolling?\nYes. Use the "Book a free demo class" form on any course page and our team will schedule a session for you.',
  ].join('\n\n');
  await knex('courses').where({ status: 'published' }).whereNull('faq_md').update({ faq_md: DEFAULT_COURSE_FAQ });

  const ids = Object.fromEntries((await knex('courses').select('id', 'slug', 'schedule', 'mode')).map((r) => [r.slug, r]));

  const MODULES_BY_SLUG = {
    'python-programming': [
      ['Getting started', ['Installing Python', 'Variables and types', 'Input and output']],
      ['Control flow', ['Conditions', 'Loops', 'Functions']],
    ],
    'full-stack-development': [
      ['Web foundations', ['Semantic HTML5', 'Modern CSS & Flexbox/Grid', 'Tailwind CSS workflow']],
      ['JavaScript & React', ['ES6+ JavaScript & async', 'React components & hooks', 'Routing and state management']],
      ['Backend & Databases', ['Node.js & Express APIs', 'PostgreSQL & SQL queries', 'Authentication & deployment']],
    ],
    'data-science': [
      ['Python for data', ['NumPy arrays & vectorisation', 'pandas DataFrames', 'Cleaning missing values']],
      ['Visualisation & stats', ['Exploratory data analysis', 'Matplotlib & Seaborn charts', 'Probability & hypothesis testing']],
      ['Machine learning basics', ['Linear & logistic regression', 'Decision trees & ensembles', 'Model evaluation & validation']],
    ],
  };

  for (const [slug, mods] of Object.entries(MODULES_BY_SLUG)) {
    const c = ids[slug];
    if (!c) continue;
    if (!(await knex('course_modules').where({ course_id: c.id }).first())) {
      await knex('course_modules').insert(
        mods.map(([title, lessons], idx) => ({ course_id: c.id, position: idx + 1, title, lessons: JSON.stringify(lessons) })),
      );
    }
  }

  // Open upcoming batches for featured & core dev courses so batch selection and checkout work out of the box.
  const BATCH_SLUGS = [
    'python-programming',
    'full-stack-development',
    'data-science',
    'spark-introduction-to-ai',
    'nexus-machine-learning',
    'venture-llm-engineering',
    'venture-rag-and-agents',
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
        name: 'Python + Data Science Starter Pack',
        description: 'Go from Python basics to data analysis, visualisation and machine learning in one bundle.',
        price_paise: 1399900,
        original_price_paise: 1699800,
        badge: 'Save ₹3,000',
        status: 'published',
        sort_order: 1,
        courseSlugs: ['python-programming', 'data-science'],
      },
      {
        slug: 'ai-foundations-and-prompting-bundle',
        name: 'AI Foundations + Prompt Engineering Bundle',
        description: 'Learn how machine learning models work and build practical generative AI workflows.',
        price_paise: 849900,
        original_price_paise: 999800,
        badge: 'Popular',
        status: 'published',
        sort_order: 2,
        courseSlugs: ['spark-introduction-to-ai', 'spark-generative-ai-and-prompting'],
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
      slug: 'choosing-ai-spark-nexus-or-venture',
      title: 'How to choose between AI Spark, AI Nexus and AI Venture',
      excerpt: 'A quick guide to picking the right starting stage based on your current coding background.',
      content_md: 'If you are new to programming, start with **AI Spark** to build Python and CS foundations. Already comfortable with loops, functions and basic problem-solving? **AI Nexus** takes you into DSA, pandas and machine learning. Ready to ship LLM apps, RAG pipelines and agents? **AI Venture** is built for production AI engineering.',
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
