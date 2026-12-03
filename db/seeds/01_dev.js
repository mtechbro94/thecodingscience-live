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
  await knex('courses').where({ slug: 'python-programming' }).whereRaw('cardinality(outcomes) = 0').update({
    outcomes: ['Write clean Python from scratch', 'Solve problems with data structures', 'Work with files, APIs and databases', 'Build and share two portfolio projects'],
    prerequisites: ['Basic computer skills', 'A laptop with internet'],
    tools: ['Python', 'VS Code', 'Git', 'Jupyter'],
    projects: ['Expense tracker', 'Weather dashboard using a public API'],
    schedule: 'Mon–Fri, 7–9 PM IST',
    next_batch_at: knex.raw("(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') + interval '16 days 19 hours') AT TIME ZONE 'Asia/Kolkata'"), // 7 PM IST whatever the server zone,
    seats_left: 12,
    faq_md: 'Do I need prior coding experience?\nNo. We start from the basics.\n\nWhat if I miss a class?\nEvery class is recorded and added to your dashboard.',
  });

  // Example marketing fields (struck-through price, audience); also only fills what's still empty.
  await knex('courses').where({ slug: 'python-programming' }).whereRaw('cardinality(audience) = 0').update({
    audience: ['Students and graduates starting out in tech', 'Working professionals moving into software or data', 'Anyone who wants to automate everyday tasks'],
  });
  for (const [slug, original] of [['python-programming', 799900], ['full-stack-development', 2499900]]) {
    await knex('courses').where({ slug }).whereNull('original_price_paise').update({ original_price_paise: original });
  }

  const ids = Object.fromEntries((await knex('courses').select('id', 'slug')).map((r) => [r.slug, r.id]));

  const hasModules = await knex('course_modules').where({ course_id: ids['python-programming'] }).first();
  if (!hasModules) {
    await knex('course_modules').insert([
      { course_id: ids['python-programming'], position: 1, title: 'Getting started', lessons: JSON.stringify(['Installing Python', 'Variables and types', 'Input and output']) },
      { course_id: ids['python-programming'], position: 2, title: 'Control flow', lessons: JSON.stringify(['Conditions', 'Loops', 'Functions']) },
    ]);
  }

  // Programmes (career tracks) come from 02_programmes.js.

  await knex('blogs')
    .insert({
      slug: 'why-learn-python-first', title: 'Why learn Python first?', excerpt: 'A short case for Python as a first language.',
      content_md: 'Python reads like English, has a huge ecosystem and is used from web to AI.', author_id: admin.id,
      status: 'published', published_at: knex.fn.now(),
    })
    .onConflict('slug').ignore();

  // Carried over from database/create_success_stories.sql.
  const stories = await knex('success_stories').count({ n: '*' }).first();
  if (!Number(stories?.n)) {
    await knex('success_stories').insert([
      { name: 'Ayesha Khan', title: 'Software Developer', body: 'The Coding Science helped me switch from a non-tech background to a full-time web developer in just a few months.', rating: 5, sort_order: 1 },
      { name: 'Rohit Sharma', title: 'Data Scientist', body: 'The projects and mentorship were exactly what I needed to crack my first Data Science internship.', rating: 5, sort_order: 2 },
      { name: 'Simran Gupta', title: 'AI Engineer', body: 'Live classes, doubt support and career guidance made the learning journey smooth and focused.', rating: 5, sort_order: 3 },
    ]);
  }

  // Public contact details.
  await knex('settings')
    .insert([
      { key: 'contact_email', value: JSON.stringify('csdsofficial249@gmail.com') },
      {
        key: 'contact_phone',
        value: JSON.stringify([
          { label: 'Management', hint: 'School partnerships & leadership inquiries', numbers: ['+91 99067 32680', '+91 788 965 2569'] },
          { label: 'Administration', hint: 'Admissions, batches & student support', numbers: ['+91 70068 85646', '+91 70061 96821'] },
          { label: 'HR', hint: 'Teaching roles & internship inquiries', numbers: ['+91 788 989 9153'] },
        ]),
      },
    ])
    .onConflict('key').ignore();

  await knex('coupons').insert({ code: 'WELCOME10', type: 'pct', value: 10 }).onConflict('code').ignore();

  if (!(await knex('trainer_positions').first('id'))) {
    await knex('trainer_positions').insert([
      {
        title: 'Python & CS Foundations Mentor (AI Spark)',
        description: 'Teach school learners (Class 5 onwards) and first-time coders computer science basics, Python programming, logic, and introductory AI projects in engaging live batches.',
        expertise_required: 'Python, Computer Science Fundamentals, Clear student-friendly communication',
        min_experience: 1,
        location: 'Jammu & Kashmir / Remote',
        employment_type: 'Part-time / Full-time',
        stipend_info: 'Competitive per-batch & monthly compensation',
        application_url: 'https://forms.gle/fPDYHY587haevqnX9',
        is_active: true,
      },
      {
        title: 'Data Science & Machine Learning Trainer (AI Nexus)',
        description: 'Mentor higher secondary and college students in Data Structures & Algorithms, NumPy/Pandas, SQL/APIs, and practical Machine Learning & Deep Learning.',
        expertise_required: 'Python, DSA, Pandas, scikit-learn, PyTorch/TensorFlow, SQL & FastAPI',
        min_experience: 2,
        location: 'Jammu & Kashmir / Remote',
        employment_type: 'Part-time / Full-time',
        stipend_info: 'Competitive per-batch & monthly compensation',
        application_url: 'https://forms.gle/fPDYHY587haevqnX9',
        is_active: true,
      },
      {
        title: 'Generative AI, Agents & Full Stack Mentor (AI Venture)',
        description: 'Guide advanced builders through LLM engineering, RAG pipelines, AI agents, MLOps, and full-stack AI product capstones.',
        expertise_required: 'LLMs, LangChain/LlamaIndex, RAG, Docker/MLOps, React & FastAPI',
        min_experience: 2,
        location: 'Jammu & Kashmir / Remote',
        employment_type: 'Part-time / Full-time',
        stipend_info: 'Competitive per-batch & monthly compensation',
        application_url: 'https://forms.gle/fPDYHY587haevqnX9',
        is_active: true,
      },
    ]);
  }
}
