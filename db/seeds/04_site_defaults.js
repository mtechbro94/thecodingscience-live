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
      { key: 'whatsapp_number', value: JSON.stringify('+918899607117') },
      {
        key: 'contact_phone',
        value: JSON.stringify([
          { label: 'Management', hint: 'School partnerships & leadership inquiries', numbers: ['+91 99067 32680'], email: 'management@thecodingscience.com' },
          { label: 'Administration', hint: 'Admissions, batches & student support', numbers: ['+91 70068 85646'], email: 'admin@thecodingscience.com' },
          { label: 'HR', hint: 'Teaching roles & internship inquiries', numbers: ['+91 788 989 9153'], email: 'hr@thecodingscience.com' },
        ]),
      },
      {
        key: 'socials',
        value: JSON.stringify({
          instagram: 'https://instagram.com/thecodingscience',
          youtube: 'https://youtube.com/@thecodingscience_jk',
          facebook: 'https://www.facebook.com/thecodingsciencejk',
          linkedin: 'https://linkedin.com/company/the-coding-science',
          telegram: 'https://t.me/thecodingscience_jk',
          website: 'https://thecodingscience.com',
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

  const INTERNSHIP_FORM_URL = 'https://forms.gle/qqKmY5Gfhtvt8j9j6';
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

  const BLOGS = [
    {
      slug: 'agentic-ai-engineers-2027',
      title: 'Why 2027 Belongs to Agentic AI Engineers — Not Just Prompt Writers',
      excerpt: 'Moving beyond single-turn chat prompts to tool-calling, Model Context Protocol (MCP), memory, human-in-the-loop guardrails, and quantitative agent evaluations.',
      published_at: '2026-12-18T09:00:00Z',
      cover: {
        storage_key: 'blog/agentic-ai.webp',
        url: '/images/blog/agentic-ai.webp',
        mime: 'image/webp',
        size: 57000,
        alt: 'Glowing interconnected autonomous AI agent nodes and tool-calling pathways',
      },
      content_md: `Over the past two years, millions of learners discovered how to write clever prompts for chat interfaces. Yet inside real engineering teams, single-turn prompting is no longer the differentiator. Companies are hiring engineers who can design **agentic systems** — software where language models plan steps, call external tools, verify their own outputs, and escalate safely to humans.

## What Makes an AI System "Agentic"?

A standard LLM call takes text in and returns text out. An **AI agent** operates in a loop:

1. **Goal decomposition:** Breaking an ambiguous user request into concrete sub-tasks.
2. **Tool calling & MCP:** Connecting to databases, APIs, code execution sandboxes, and internal services through structured schemas such as the **Model Context Protocol (MCP)**.
3. **State & memory:** Remembering prior decisions, user preferences, and intermediate tool results across multi-step workflows.
4. **Guardrails & human-in-the-loop:** Pausing before high-impact actions (like sending emails, modifying production records, or approving transactions) for explicit verification.

## Why Evaluation Matters More Than Clever Prompts

In production, an agent that succeeds 80% of the time in a 5-step workflow fails on most end-to-end runs. Senior AI engineers treat prompts and tool definitions like production code:

- **Golden task suites:** Testing every change against 30–50 realistic multi-step scenarios.
- **Latency and cost budgets:** Knowing when a fast, lightweight model can route or summarize while reserving frontier reasoning for hard planning steps.
- **Failure recovery:** Handling timeouts, malformed tool arguments, and partial results gracefully.

## How to Build These Skills Today

At **The Coding Science**, our **AI Architects** programme and **Agentic AI Internship** focus directly on these production patterns — from building MCP-connected assistants to running automated agent evaluations. If you already know Python and basic APIs, start by wrapping a single reliable tool around an LLM and writing 10 automated checks for it before adding a second tool.`,
    },
    {
      slug: 'production-rag-chunking-hybrid-search-evals',
      title: 'Production RAG Without Hallucinations: Chunking, Hybrid Search & Evals',
      excerpt: 'Why naive vector search fails on real documents, and how semantic chunking, hybrid retrieval, re-ranking, and inline citations turn LLM demos into dependable tools.',
      published_at: '2026-12-12T09:00:00Z',
      cover: {
        storage_key: 'blog/production-rag.webp',
        url: '/images/blog/production-rag.webp',
        mime: 'image/webp',
        size: 51000,
        alt: 'Glowing document cards flowing through an optical search prism into a structured knowledge graph',
      },
      content_md: `Calling an LLM API takes ten lines of code. Grounding that model on your company's PDFs, policies, or product manuals without confident hallucinations is an engineering discipline. Most "chat with your docs" demos fail in production because teams treat **Retrieval-Augmented Generation (RAG)** as a one-time vector upload.

## 1. Fix Your Chunking Before Tuning Your Prompt

If your retriever splits a pricing table or a code snippet right down the middle, even the strongest language model will guess the missing half.

- **Structure-aware splitting:** Respect headings, tables, and list boundaries rather than slicing blindly every 500 characters.
- **Metadata enrichment:** Attach the document title, section heading, and page number to every chunk so the model has context *and* can cite its source.

## 2. Combine Dense Vectors with Keyword Search

Semantic embeddings are great at matching concepts ("refund policy" ↔ "money-back guarantee"), but they often miss exact part numbers, error codes, or acronyms. **Hybrid search** pairs dense vector similarity with **BM25 lexical search**, then passes the top candidates through a **cross-encoder re-ranker** so the most relevant 4–6 passages reach the model context window.

## 3. Enforce Citations and "I Don't Know" Behavior

A dependable RAG assistant should cite the exact source behind every claim — and refuse to invent an answer when retrieval scores fall below a threshold.

## 4. Measure Retrieval and Generation Separately

Borrowing from frameworks like **Ragas**, track at least three numbers on a golden question set:

- **Context Recall:** Did the retriever actually fetch the right paragraph?
- **Faithfulness:** Is every sentence in the final answer supported by the fetched context?
- **Answer Relevance:** Did it directly address the user's question?

Students in our **LLMs and RAG** track and internship build this complete pipeline from scratch — turning fragile prototypes into verifiable knowledge assistants.`,
    },
    {
      slug: 'full-stack-development-ai-era',
      title: 'Full Stack Development in the AI Era: Shipping Faster Without Losing Rigor',
      excerpt: 'How React, Node.js, PostgreSQL, and AI pair programming work together — and why fundamentals like data modeling, API contracts, and code review matter more than ever.',
      published_at: '2026-12-05T09:00:00Z',
      cover: {
        storage_key: 'blog/full-stack-ai.webp',
        url: '/images/blog/full-stack-ai.webp',
        mime: 'image/webp',
        size: 45000,
        alt: 'Isometric dark-mode UI wireframe layers connected to API pathways and database nodes',
      },
      content_md: `AI coding assistants can scaffold a React form or write an Express route in seconds. That speed has created a common misconception among beginners: that full stack fundamentals no longer matter. In reality, the opposite is true. When code generation becomes cheap, **architecture, debugging, and review become the real job**.

## Where AI Accelerates You — And Where It Needs Your Judgment

AI pair programmers shine at boilerplate: CRUD endpoints, Tailwind layouts, migration templates, and unit test scaffolding. Left unsupervised, however, generated code often introduces subtle bugs:

- **N+1 database queries** that work with 10 test rows and stall with 10,000 users.
- **Missing authorization checks** where an endpoint checks login status but forgets ownership.
- **Drifting API contracts** between frontend loaders and backend validation schemas.

## The Core Stack That Keeps Teams Productive

Across modern product startups, a clean full stack foundation remains remarkably consistent:

1. **Relational data modeling (PostgreSQL):** Clear foreign keys, constraints, and indexes protect data integrity far better than ad-hoc application checks.
2. **Typed/validated APIs (Node.js + Zod):** Validating every request body and query parameter at the boundary prevents entire classes of runtime errors.
3. **Component-driven UI (React + SSR):** Fast initial page loads, accessible forms, and predictable state management.

## Learn by Shipping Real Pull Requests

In **Full Stack Development with AI**, our learners don't just watch syntax tutorials — they design schemas, build end-to-end features with React and PostgreSQL, use AI assistants responsibly for speed, and go through strict pull-request reviews just like an engineering team.`,
    },
    {
      slug: 'python-to-data-science-analytics-roadmap',
      title: 'From Python Basics to Data Science & Analytics: A Practical Roadmap for Students',
      excerpt: 'A clear, step-by-step path from Python and SQL fundamentals to Pandas, Power BI dashboards, scikit-learn models, and deployed Streamlit apps that stand out.',
      published_at: '2026-11-26T09:00:00Z',
      cover: {
        storage_key: 'blog/data-science-roadmap.webp',
        url: '/images/blog/data-science-roadmap.webp',
        mime: 'image/webp',
        size: 38000,
        alt: 'Glowing 3D data visualization curves, scatter plot clusters, and ascending analytics bars',
      },
      content_md: `Every week, students across Jammu & Kashmir ask us the same question: *"Should I learn Data Analytics first, or jump straight into Machine Learning?"* The best answer is to follow a layered roadmap where each skill directly powers the next.

## Stage 1: Python & Analytical SQL

Before touching neural networks, get fluent in the tools used on 90% of real data jobs:

- **Python foundations:** Lists, dictionaries, functions, clean file handling, and working with virtual environments.
- **SQL fluency:** \`SELECT\`, \`JOIN\`, \`GROUP BY\`, CTEs, and window functions. Most business data lives in relational tables, not clean CSVs.

## Stage 2: Data Wrangling & Business Intelligence

Real datasets have missing dates, duplicate rows, and inconsistent text. Practice cleaning messy public or local datasets using **Pandas** and **NumPy**, then turn your findings into executive-ready **Power BI** or **Tableau** dashboards that answer concrete business questions (revenue trends, churn drivers, regional performance).

## Stage 3: Statistical Thinking & Supervised ML

Once you can clean and visualize data, **scikit-learn** becomes intuitive instead of magical:

- Understand train/test splits, cross-validation, and data leakage.
- Master linear/logistic regression, random forests, and gradient boosting before chasing deep learning.
- Interpret precision, recall, RMSE, and feature importance in plain business language.

## Stage 4: Deploy Your Work as an Interactive App

Recruiters rarely read a 200-cell notebook. Wrap your best model or analytics project in a clean **Streamlit** web app, deploy it online, and write a concise README explaining the problem, dataset, and results.

Whether you choose our **Data Analytics** or **Data Science with Python** internship track, focus on finishing 2–3 end-to-end projects you can explain with confidence.`,
    },
  ];

  if (!(await knex('blogs').first('id'))) {
    const admin = await knex('users').where({ role: 'admin' }).first('id');
    for (const post of BLOGS) {
      const { cover, ...row } = post;
      let media = await knex('media').where({ storage_key: cover.storage_key }).first('id');
      if (!media) {
        [media] = await knex('media').insert(cover).returning('id');
      }
      await knex('blogs')
        .insert({
          ...row,
          cover_media_id: media.id,
          author_id: admin?.id ?? null,
          status: 'published',
        })
        .onConflict('slug')
        .ignore();
    }
  }

  const WORKSHOPS = [
    {
      title: 'Build Your First AI Agent & Workflow Automation',
      description: 'A focused 2-hour live hands-on workshop where students and developers build a working tool-calling AI assistant from scratch and learn how modern agentic workflows operate.',
      posterKey: 'blog/agentic-ai.webp',
      event_date: 'Monthly · 1st Saturday',
      time_slot: '4:00 PM – 6:00 PM IST (2 Hours)',
      mode: 'Live Online + Hybrid (J&K)',
      fee_label: 'Free',
      registration_url: null,
      is_active: true,
      sort_order: 1,
    },
    {
      title: 'AI Tools & Prompt Engineering Bootcamp for Students & Teachers',
      description: 'A practical 2-hour interactive session covering structured prompting, avoiding hallucinations, study & lesson-planning workflows, and building a live mini-project.',
      posterKey: 'courses/ae-106-generative-ai-tools-and-prompt-engineering.svg',
      event_date: 'Monthly · 3rd Saturday',
      time_slot: '4:00 PM – 6:00 PM IST (2 Hours)',
      mode: 'Live Online + Hybrid (J&K)',
      fee_label: 'Free',
      registration_url: null,
      is_active: true,
      sort_order: 2,
    },
  ];

  if (!(await knex('workshops').first('id'))) {
    for (const w of WORKSHOPS) {
      const { posterKey, ...row } = w;
      const media = await knex('media').where({ storage_key: posterKey }).first('id');
      await knex('workshops').insert({ ...row, poster_media_id: media?.id ?? null });
    }
  }
}
