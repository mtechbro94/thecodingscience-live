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
    ])
    .onConflict('key').ignore();

  if (!(await knex('trainer_positions').first('id'))) {
    await knex('trainer_positions').insert([
      {
        title: 'Python & CS Foundations Mentor (AI Spark · Beginner)',
        description: 'Teach Beginner-level learners and first-time coders computer science basics, Python programming, logic, and introductory AI projects in engaging live batches.',
        expertise_required: 'Python, Computer Science Fundamentals, Clear learner-friendly communication',
        min_experience: 1,
        location: 'Jammu & Kashmir / Remote',
        employment_type: 'Part-time / Full-time',
        stipend_info: 'Competitive per-batch & monthly compensation',
        application_url: 'https://forms.gle/fPDYHY587haevqnX9',
        is_active: true,
      },
      {
        title: 'Data Science & Machine Learning Trainer (AI Nexus · Intermediate)',
        description: 'Mentor Intermediate learners in Data Structures & Algorithms, NumPy/Pandas, SQL/APIs, and practical Machine Learning & Deep Learning.',
        expertise_required: 'Python, DSA, Pandas, scikit-learn, PyTorch/TensorFlow, SQL & FastAPI',
        min_experience: 2,
        location: 'Jammu & Kashmir / Remote',
        employment_type: 'Part-time / Full-time',
        stipend_info: 'Competitive per-batch & monthly compensation',
        application_url: 'https://forms.gle/fPDYHY587haevqnX9',
        is_active: true,
      },
      {
        title: 'Generative AI, Agents & Full Stack Mentor (AI Venture · Advanced)',
        description: 'Guide Advanced learners through LLM engineering, RAG pipelines, AI agents, MLOps, and full-stack AI product capstones.',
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
