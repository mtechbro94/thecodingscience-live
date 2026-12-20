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

  const INTERNSHIP_FORM_URL = 'https://forms.gle/T39ynWzZ89nNMsNi6';
  const INTERNSHIPS = [
    {
      title: 'Generative AI',
      description: 'Build practical Generative AI workflows, prompt pipelines, structured-output tools, and multimodal prototypes guided by practicing AI engineers with weekly code reviews and a live demo.',
      duration: '8–12 weeks · Hybrid (J&K) / Remote',
      skills: ['Prompt Engineering', 'Claude / OpenAI / Gemini APIs', 'Structured Outputs', 'Python', 'FastAPI', 'Evaluation'],
      category: 'industrial',
      external_form_url: INTERNSHIP_FORM_URL,
      is_active: true,
    },
    {
      title: 'Full Stack Development with AI',
      description: 'Ship production web applications end-to-end — React frontends, Node.js and PostgreSQL backends, authentication, and AI-assisted development workflows with strict PR reviews.',
      duration: '8–12 weeks · Hybrid (J&K) / Remote',
      skills: ['React', 'Node.js / Express', 'PostgreSQL', 'REST APIs', 'Tailwind CSS', 'AI Pair Programming'],
      category: 'industrial',
      external_form_url: INTERNSHIP_FORM_URL,
      is_active: true,
    },
    {
      title: 'LLMs and RAG',
      description: 'Design, ground, and evaluate Retrieval-Augmented Generation (RAG) assistants over real documents with citations, hybrid search, LoRA/QLoRA fine-tuning, and retrieval metrics.',
      duration: '8–12 weeks · Hybrid (J&K) / Remote',
      skills: ['LLM APIs', 'Vector Databases', 'Hybrid Search', 'Chunking & Re-ranking', 'LoRA / QLoRA', 'Ragas / Evaluation'],
      category: 'industrial',
      external_form_url: INTERNSHIP_FORM_URL,
      is_active: true,
    },
    {
      title: 'Data Analytics',
      description: 'Clean real datasets, write analytical SQL, automate reporting, and build interactive Power BI and Tableau decision dashboards for local businesses and operations.',
      duration: '8–12 weeks · Hybrid (J&K) / Remote',
      skills: ['SQL (Joins, CTEs, Window Functions)', 'Excel', 'Power BI / Tableau', 'Pandas', 'GenAI Queries', 'KPI Dashboards'],
      category: 'industrial',
      external_form_url: INTERNSHIP_FORM_URL,
      is_active: true,
    },
    {
      title: 'Data Science with Python',
      description: 'Explore datasets, engineer features, train and validate supervised ML models in scikit-learn, and deploy interactive data science web apps in Streamlit.',
      duration: '8–12 weeks · Hybrid (J&K) / Remote',
      skills: ['Python', 'NumPy & Pandas', 'Matplotlib & Seaborn', 'Statistics', 'scikit-learn', 'Streamlit'],
      category: 'industrial',
      external_form_url: INTERNSHIP_FORM_URL,
      is_active: true,
    },
    {
      title: 'Agentic AI',
      description: 'Build autonomous tool-using and multi-agent systems with human-in-the-loop approvals, memory, MCP integrations, workflow automation, and quantitative agent safety evaluations.',
      duration: '8–12 weeks · Hybrid (J&K) / Remote',
      skills: ['Tool Calling', 'MCP (Model Context Protocol)', 'Multi-Agent Workflows', 'Memory & Guardrails', 'Automation', 'Agent Evals'],
      category: 'industrial',
      external_form_url: INTERNSHIP_FORM_URL,
      is_active: true,
    },
  ];

  if (!(await knex('internships').first('id'))) {
    await knex('internships').insert(INTERNSHIPS);
  }
}
