/**
 * Production-safe site defaults: public contact details (Management, Administration, HR)
 * and Hiring For Trainers positions. Never creates accounts and leaves existing rows untouched,
 * so edits made in Admin → Settings or Admin → Positions survive re-runs.
 * @param {import('knex').Knex} knex
 */
export async function seed(knex) {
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
      {
        key: 'socials',
        value: JSON.stringify({
          linkedin: 'https://linkedin.com/in/aaqib-rashid-mir',
          website: 'https://thecodingscience.com',
          facebook: 'https://facebook.com/share/1HNErweGNF',
          instagram: 'https://instagram.com/aiwithaaqib?igsh=MXZtamFoaGxpaDFmNg==',
          youtube: 'https://www.youtube.com/@aiwithmir',
        }),
      },
    ])
    .onConflict('key').ignore();

  const POSITIONS = [
    {
      legacyTitle: 'Python & CS Foundations Mentor (AI Spark · Beginner)',
      title: 'Foundations, Scratch, Python & Web Mentor (AI Explorers · Beginner)',
      description: 'Teach Class 6+ and first-time learners digital essentials, Scratch logic, Python basics, responsive HTML/CSS/JS, data literacy, and safe prompt engineering in engaging live batches.',
      expertise_required: 'Python, Scratch, HTML/CSS/JS, Teaching Clarity & Student Mentorship',
      min_experience: 1,
      location: 'Jammu & Kashmir / Remote',
      employment_type: 'Part-time / Full-time',
      stipend_info: 'Competitive per-batch & monthly compensation',
      application_url: 'https://forms.gle/fPDYHY587haevqnX9',
      is_active: true,
    },
    {
      legacyTitle: 'Data Science & Machine Learning Trainer (AI Nexus · Intermediate)',
      title: 'Full Stack, DSA, Data Analytics & ML Trainer (AI Innovators · Intermediate)',
      description: 'Mentor Intermediate learners in Python software engineering, DSA, React/Node.js Full Stack development, SQL/Power BI data analytics, Machine Learning, and Generative AI apps.',
      expertise_required: 'Python, DSA, React, Node.js, SQL, Pandas, scikit-learn & LLM APIs',
      min_experience: 2,
      location: 'Jammu & Kashmir / Remote',
      employment_type: 'Part-time / Full-time',
      stipend_info: 'Competitive per-batch & monthly compensation',
      application_url: 'https://forms.gle/fPDYHY587haevqnX9',
      is_active: true,
    },
    {
      legacyTitle: 'Generative AI, Agents & Full Stack Mentor (AI Venture · Advanced)',
      title: 'Deep Learning, RAG, Agents & MLOps Mentor (AI Architects · Advanced)',
      description: 'Guide Advanced engineers through Deep Learning, Computer Vision & Multimodal AI, LLM Engineering & RAG, Agentic AI, MLOps/LLMOps, and AI Product Engineering capstones.',
      expertise_required: 'PyTorch, Computer Vision, LLMs, RAG, Agentic AI, Docker/MLOps & FastAPI',
      min_experience: 2,
      location: 'Jammu & Kashmir / Remote',
      employment_type: 'Part-time / Full-time',
      stipend_info: 'Competitive per-batch & monthly compensation',
      application_url: 'https://forms.gle/fPDYHY587haevqnX9',
      is_active: true,
    },
  ];

  if (!(await knex('trainer_positions').first('id'))) {
    await knex('trainer_positions').insert(POSITIONS.map(({ legacyTitle: _legacy, ...row }) => row));
  } else {
    for (const { legacyTitle, ...row } of POSITIONS) {
      await knex('trainer_positions').where({ title: legacyTitle }).update(row);
    }
  }
}
