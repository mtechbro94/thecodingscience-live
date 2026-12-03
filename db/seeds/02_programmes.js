/**
 * The three AI programmes (career tracks) and their 18 courses. Safe to run in production
 * (`pnpm db:seed:programmes`): it creates no accounts, and a row that already exists is left alone,
 * so anything edited in the admin panel is never overwritten.
 * @param {import('knex').Knex} knex
 */

const AUDIENCE = {
  beginner: [
    'School students (Class 5 onwards) across Jammu & Kashmir',
    'Complete beginners taking their first step into coding and AI',
    'Curious young minds looking for practical skills beyond textbooks',
  ],
  intermediate: [
    'Higher secondary and college students with a basic coding foundation',
    'Learners who finished AI Spark or already know basic programming',
    'Students preparing for data science, machine learning and internships',
  ],
  advanced: [
    'Learners with strong programming fundamentals and intermediate AI skills',
    'Builders who finished AI Nexus or already train machine learning models',
    'Aspiring AI engineers ready to design, deploy and ship full AI products',
  ],
};
const SCHEDULE = { beginner: 'Weekends, 10 AM to 12 PM IST', intermediate: 'Mon, Wed, Fri, 7 to 9 PM IST', advanced: 'Tue, Thu, Sat, 7 to 9 PM IST' };

/** @type {{ slug: string, name: string, badge: string, summary: string, description: string, duration: string, price: number, original: number, level: 'beginner' | 'intermediate' | 'advanced', outcomes: string[], requirements: string[], courses: any[] }[]} */
const PROGRAMMES = [
  {
    slug: 'ai-spark', name: 'AI Spark', badge: 'Class 5+ & Beginners', level: 'beginner', duration: '6 months', price: 24999, original: 33994,
    summary: 'Built for school students (Class 5 onwards) and first-time learners — start from zero, learn Python and build your first AI projects.',
    description: 'AI Spark is designed especially for school learners from Class 5 upwards across Jammu & Kashmir and anyone starting completely fresh in computer science and AI. No prior coding experience is needed. Students learn how computers and the web work, write Python every week, explore the maths and logic behind AI visually, and finish by building real machine learning and generative AI projects in a supportive, school-friendly batch.',
    outcomes: ['Understand how computers, programs and the internet work', 'Write Python programs with confidence', 'Read data and answer questions with it', 'Train and test a simple machine learning model', 'Use generative AI tools thoughtfully and responsibly'],
    requirements: ['A laptop with internet', 'Open to Class 5+ school students and beginners — no coding experience needed'],
    courses: [
      { slug: 'spark-computer-science-fundamentals', title: 'Computer Science Fundamentals', duration: '5 weeks', price: 3999, original: 5999,
        summary: 'How computers, programs, networks and the web really work, explained from the ground up.',
        tools: ['Browser', 'Command line', 'VS Code'], projects: ['Build and publish a personal web page', 'Trace a web request from browser to server'],
        outcomes: ['Explain how hardware, software and the internet fit together', 'Use the command line and a code editor', 'Think through problems step by step'],
        modules: [['How computers work', ['Bits, bytes and binary', 'CPU, memory and storage', 'Operating systems']], ['Programs and algorithms', ['What is an algorithm', 'Flowcharts and pseudocode', 'Variables, logic and loops']], ['Networks and the web', ['IP, DNS and HTTP', 'Browsers and servers', 'Safety and privacy online']], ['Working like a developer', ['Command line basics', 'Files, folders and Git intro', 'Publish your first page']]] },
      { slug: 'spark-python-programming', title: 'Python Programming for Beginners', duration: '8 weeks', price: 5999, original: 8999,
        summary: 'Learn Python from the first line: variables, loops, functions, files and small projects.',
        tools: ['Python', 'VS Code', 'Jupyter', 'Git'], projects: ['Number guessing game', 'Expense tracker', 'Quiz app that reads questions from a file'],
        outcomes: ['Write clean Python programs', 'Break problems into functions', 'Read and write files and handle errors'],
        modules: [['Python basics', ['Install and run Python', 'Variables and types', 'Input and output']], ['Control flow', ['Conditions', 'Loops', 'Functions']], ['Data in Python', ['Lists and tuples', 'Dictionaries and sets', 'Strings']], ['Files and projects', ['Reading and writing files', 'Errors and debugging', 'Mini project']]] },
      { slug: 'spark-maths-and-logic-for-ai', title: 'Maths and Logic for AI', duration: '5 weeks', price: 3999, original: 5999,
        summary: 'The maths AI relies on, taught visually: logic, algebra, probability and statistics.',
        tools: ['Python', 'NumPy', 'Desmos'], projects: ['Predict exam scores with a simple line fit', 'Probability simulator for dice and cards'],
        outcomes: ['Use algebra and graphs to describe relationships', 'Reason about chance with probability', 'Summarise data with averages and spread'],
        modules: [['Logic and sets', ['Boolean logic', 'Sets and Venn diagrams', 'Truth tables']], ['Algebra and graphs', ['Functions and graphs', 'Slope and lines', 'Exponents and logs']], ['Probability', ['Chance and outcomes', 'Conditional probability', 'Simulations in Python']], ['Statistics', ['Mean, median and spread', 'Distributions', 'Correlation']]] },
      { slug: 'spark-data-literacy', title: 'Data Literacy with Excel and SQL', duration: '6 weeks', price: 4999, original: 6999,
        summary: 'Collect, clean, query and chart data, the skill every AI project starts with.',
        tools: ['Excel or Google Sheets', 'SQL', 'SQLite'], projects: ['Sales dashboard in a spreadsheet', 'Query a movie database with SQL'],
        outcomes: ['Clean messy data', 'Answer questions with SQL queries', 'Present findings in clear charts'],
        modules: [['Working with data', ['Rows, columns and types', 'Cleaning data', 'Sorting and filtering']], ['Spreadsheets', ['Formulas and functions', 'Pivot tables', 'Charts']], ['SQL basics', ['SELECT and WHERE', 'GROUP BY and aggregates', 'Joins']], ['Telling the story', ['Choosing the right chart', 'Dashboards', 'Present your findings']]] },
      { slug: 'spark-introduction-to-ai', featured: true, title: 'Introduction to AI and Machine Learning', duration: '7 weeks', price: 5999, original: 8999,
        summary: 'What AI is, how machines learn from data, and how to train your first models.',
        tools: ['Python', 'scikit-learn', 'Google Colab'], projects: ['House price predictor', 'Spam message classifier', 'Image classifier with a no-code tool'],
        outcomes: ['Explain supervised and unsupervised learning', 'Train, test and compare simple models', 'Spot bias and limits in AI systems'],
        modules: [['What is AI', ['A short history of AI', 'AI, ML and deep learning', 'AI in everyday products']], ['Learning from data', ['Features and labels', 'Training and testing', 'Overfitting']], ['Your first models', ['Regression', 'Classification', 'Clustering']], ['Using AI responsibly', ['Bias and fairness', 'Privacy and safety', 'Mini project']]] },
      { slug: 'spark-generative-ai-and-prompting', title: 'Generative AI and Prompt Engineering', duration: '4 weeks', price: 3999, original: 5999,
        summary: 'Use ChatGPT-style tools well: write strong prompts, check outputs and automate small tasks.',
        tools: ['ChatGPT', 'Claude', 'Gemini', 'Python'], projects: ['Personal study assistant', 'Content and email helper with reusable prompts', 'AI Spark capstone: a small AI tool of your choice'],
        outcomes: ['Write clear, structured prompts', 'Check AI answers for errors', 'Build a small AI-powered tool for yourself'],
        modules: [['How generative AI works', ['Language models in plain words', 'Strengths and weaknesses', 'Hallucinations']], ['Prompting', ['Roles, context and examples', 'Step-by-step prompts', 'Prompt templates']], ['Real tasks', ['Research and summaries', 'Writing and editing', 'Study and coding help']], ['Capstone', ['Plan your tool', 'Build with the API', 'Present your project']]] },
    ],
  },
  {
    slug: 'ai-nexus', name: 'AI Nexus', badge: 'Higher Secondary & College', level: 'intermediate', duration: '8 months', price: 44999, original: 61994,
    summary: 'For intermediate learners with basic CS foundations — master DSA, data analysis, machine learning, deep learning and APIs.',
    description: 'AI Nexus is crafted for higher secondary students, college learners and intermediate coders who already have a foundation in computer science and basic programming. You sharpen algorithmic thinking with data structures, analyse real-world datasets, train and tune machine learning and neural network models, and connect everything through databases and REST APIs.',
    outcomes: ['Solve problems with data structures and algorithms', 'Analyse and visualise real datasets', 'Build, tune and evaluate machine learning models', 'Train neural networks for text and images', 'Serve model results through a database-backed API'],
    requirements: ['Basic Python or foundational CS knowledge', 'Comfort with high-school maths'],
    courses: [
      { slug: 'nexus-data-structures-and-algorithms', title: 'Data Structures and Algorithms with Python', duration: '8 weeks', price: 7999, original: 11999,
        summary: 'Arrays, stacks, trees, graphs and the algorithms that make programs fast.',
        tools: ['Python', 'VS Code', 'LeetCode'], projects: ['Autocomplete with a trie', 'Route finder on a city graph'],
        outcomes: ['Pick the right data structure for a problem', 'Analyse time and space cost', 'Solve interview-style problems'],
        modules: [['Foundations', ['Big-O', 'Arrays and strings', 'Recursion']], ['Core structures', ['Stacks and queues', 'Linked lists', 'Hash maps']], ['Trees and graphs', ['Binary trees', 'Heaps', 'Graph search']], ['Algorithms', ['Sorting and searching', 'Dynamic programming', 'Practice sets']]] },
      { slug: 'nexus-data-analysis', title: 'Data Analysis with NumPy, Pandas and Visualisation', duration: '7 weeks', price: 7999, original: 11999,
        summary: 'Turn raw data into insight with NumPy, pandas, Matplotlib and Seaborn.',
        tools: ['NumPy', 'pandas', 'Matplotlib', 'Seaborn', 'Jupyter'], projects: ['Analyse a public health dataset', 'Sales trends report with charts'],
        outcomes: ['Load, clean and reshape data with pandas', 'Explore data and find patterns', 'Build clear visual reports'],
        modules: [['NumPy', ['Arrays', 'Vector operations', 'Random numbers']], ['pandas', ['DataFrames', 'Cleaning and missing values', 'Group and merge']], ['Visualisation', ['Matplotlib', 'Seaborn', 'Dashboards']], ['Case study', ['Frame the question', 'Explore and clean', 'Report findings']]] },
      { slug: 'nexus-machine-learning', featured: true, title: 'Machine Learning in Practice', duration: '10 weeks', price: 9999, original: 14999,
        summary: 'Build, tune and evaluate regression, classification and clustering models the way teams do.',
        tools: ['scikit-learn', 'pandas', 'XGBoost', 'Jupyter'], projects: ['Customer churn predictor', 'Loan approval model with fairness checks', 'Recommendation engine'],
        outcomes: ['Build end-to-end ML pipelines', 'Tune models and avoid overfitting', 'Choose and explain evaluation metrics'],
        modules: [['Supervised learning', ['Linear and logistic regression', 'Trees and forests', 'Gradient boosting']], ['Model quality', ['Cross-validation', 'Metrics that matter', 'Hyperparameter tuning']], ['Features and pipelines', ['Feature engineering', 'Pipelines', 'Imbalanced data']], ['Unsupervised and projects', ['Clustering', 'Dimensionality reduction', 'End-to-end project']]] },
      { slug: 'nexus-deep-learning', title: 'Deep Learning with Neural Networks', duration: '10 weeks', price: 11999, original: 17999,
        summary: 'Neural networks, CNNs and sequence models with TensorFlow and PyTorch.',
        tools: ['PyTorch', 'TensorFlow', 'Google Colab', 'NumPy'], projects: ['Handwritten digit recogniser', 'Image classifier on your own photos', 'Sentiment analysis on reviews'],
        outcomes: ['Explain how neural networks learn', 'Train CNNs for images', 'Train models for text and sequences'],
        modules: [['Neural network basics', ['Neurons and layers', 'Backpropagation', 'Optimisers']], ['Computer vision', ['Convolutions', 'CNN architectures', 'Transfer learning']], ['Sequences and text', ['Embeddings', 'RNNs and LSTMs', 'Intro to attention']], ['Training well', ['Regularisation', 'Debugging training', 'Project']]] },
      { slug: 'nexus-databases-and-apis', title: 'SQL, Databases and REST APIs', duration: '6 weeks', price: 7999, original: 11999,
        summary: 'Store data in PostgreSQL and expose it through clean, tested APIs with FastAPI.',
        tools: ['PostgreSQL', 'SQL', 'FastAPI', 'Git', 'Postman'], projects: ['Library management API', 'Prediction endpoint for a trained model'],
        outcomes: ['Design relational tables', 'Write joins and aggregate queries', 'Build and test a REST API'],
        modules: [['Relational databases', ['Tables and keys', 'Normalisation', 'Joins']], ['Advanced SQL', ['Aggregates and windows', 'Indexes', 'Transactions']], ['APIs with FastAPI', ['REST basics', 'Validation', 'Authentication']], ['Model serving', ['Load a saved model', 'Prediction endpoint', 'Testing and docs']]] },
      { slug: 'nexus-nlp-and-computer-vision', title: 'NLP and Computer Vision Foundations', duration: '8 weeks', price: 9999, original: 14999,
        summary: 'Teach machines to read text and see images with modern open-source tools.',
        tools: ['Hugging Face', 'spaCy', 'OpenCV', 'PyTorch'], projects: ['News topic classifier', 'Face and object detector with OpenCV', 'AI Nexus capstone: a vision or text product'],
        outcomes: ['Clean and model text data', 'Use pretrained transformers', 'Detect and classify objects in images'],
        modules: [['Text processing', ['Tokenisation', 'TF-IDF', 'Word embeddings']], ['Transformers for text', ['Pretrained models', 'Fine-tuning', 'Evaluation']], ['Image processing', ['OpenCV basics', 'Detection', 'Segmentation intro']], ['Capstone', ['Pick a problem', 'Build and evaluate', 'Demo day']]] },
    ],
  },
  {
    slug: 'ai-venture', name: 'AI Venture', badge: 'Advanced Builders', level: 'advanced', duration: '10 months', price: 69999, original: 94994,
    summary: 'For learners with solid CS & ML foundations — architect LLM apps, AI agents, MLOps pipelines and production AI products.',
    description: 'AI Venture is the advanced track for learners who already have strong programming and intermediate machine learning skills and are ready to engineer at an industry level. You build LLM-powered applications and autonomous agents, deploy and monitor models with MLOps pipelines, dive deep into transformers and vision architectures, and launch a full-stack AI capstone mentored by practitioners.',
    outcomes: ['Build LLM applications with retrieval and tools', 'Design AI agents that complete multi-step tasks', 'Deploy, monitor and scale models in production', 'Ship a full-stack AI product with a real user flow', 'Present a capstone project to industry mentors'],
    requirements: ['Strong Python and core computer science skills', 'Prior experience with machine learning fundamentals', 'Basic SQL and Git'],
    courses: [
      { slug: 'venture-llm-engineering', featured: true, title: 'Generative AI and LLM Engineering', duration: '8 weeks', price: 12999, original: 18999,
        summary: 'How large language models work and how to build reliable applications on top of them.',
        tools: ['OpenAI API', 'Anthropic API', 'LangChain', 'Hugging Face', 'Python'], projects: ['Customer support assistant', 'Structured data extractor with validation'],
        outcomes: ['Call and orchestrate LLM APIs', 'Design prompts and structured outputs', 'Evaluate and fine-tune language models'],
        modules: [['Inside LLMs', ['Tokens and context', 'Transformers recap', 'Sampling and control']], ['Building with APIs', ['Chat and tool calls', 'Structured output', 'Streaming and cost']], ['Quality', ['Evaluation sets', 'Guardrails', 'Prompt versioning']], ['Customising models', ['Fine-tuning basics', 'LoRA', 'When not to fine-tune']]] },
      { slug: 'venture-rag-and-agents', featured: true, title: 'Retrieval-Augmented Generation and AI Agents', duration: '8 weeks', price: 13999, original: 19999,
        summary: 'Give models your own knowledge and the ability to use tools and finish multi-step tasks.',
        tools: ['LangChain', 'LlamaIndex', 'Pinecone', 'ChromaDB', 'Python'], projects: ['Chat with your documents', 'Research agent that browses and writes reports'],
        outcomes: ['Build a RAG pipeline end to end', 'Choose chunking, embeddings and vector stores', 'Design agents with tools, memory and checks'],
        modules: [['Retrieval', ['Embeddings', 'Vector databases', 'Chunking strategies']], ['RAG pipelines', ['Retrieval and reranking', 'Citations', 'Evaluating RAG']], ['Agents', ['Tool use', 'Planning and memory', 'Multi-agent patterns']], ['Reliability', ['Failure modes', 'Observability', 'Cost control']]] },
      { slug: 'venture-mlops', title: 'MLOps: Deploying and Monitoring AI Systems', duration: '8 weeks', price: 12999, original: 18999,
        summary: 'Package, deploy, monitor and retrain models like a production engineering team.',
        tools: ['Docker', 'MLflow', 'GitHub Actions', 'AWS', 'FastAPI'], projects: ['Containerised model API with CI/CD', 'Drift monitor with automatic alerts'],
        outcomes: ['Package models in containers', 'Automate tests and deployment', 'Track experiments and monitor drift'],
        modules: [['Packaging', ['Reproducible environments', 'Docker for ML', 'Model registries']], ['Automation', ['CI/CD pipelines', 'Testing ML code', 'Experiment tracking']], ['Deployment', ['Cloud deployment', 'Scaling and latency', 'Batch and real time']], ['Operations', ['Monitoring and drift', 'Retraining', 'Incident handling']]] },
      { slug: 'venture-advanced-deep-learning', title: 'Advanced Deep Learning: Vision and Transformers', duration: '10 weeks', price: 14999, original: 21999,
        summary: 'Modern architectures: vision transformers, diffusion models and multimodal AI.',
        tools: ['PyTorch', 'Hugging Face', 'Weights and Biases', 'CUDA'], projects: ['Fine-tune a vision transformer', 'Text-to-image pipeline with diffusion'],
        outcomes: ['Implement attention and transformer blocks', 'Fine-tune large pretrained models', 'Work with multimodal and generative models'],
        modules: [['Transformers in depth', ['Self-attention', 'Encoder and decoder', 'Training at scale']], ['Vision', ['Vision transformers', 'Detection and segmentation', 'Self-supervised learning']], ['Generative models', ['Autoencoders and GANs', 'Diffusion models', 'Multimodal models']], ['Research to practice', ['Reading papers', 'Reproducing results', 'Optimisation and quantisation']]] },
      { slug: 'venture-full-stack-ai-products', title: 'Building Full-Stack AI Products', duration: '8 weeks', price: 13999, original: 19999,
        summary: 'Turn a model into a product: React front end, FastAPI back end, auth, payments and deployment.',
        tools: ['React', 'FastAPI', 'PostgreSQL', 'Docker', 'Vercel'], projects: ['AI writing assistant with accounts and usage limits', 'Subscription-ready AI web app'],
        outcomes: ['Build a React interface for an AI feature', 'Add accounts, limits and payments', 'Deploy and monitor a live app'],
        modules: [['Product thinking', ['Find a real problem', 'Scope an MVP', 'Design the flow']], ['Front end', ['React fundamentals', 'Streaming responses', 'State and forms']], ['Back end', ['FastAPI services', 'Auth and sessions', 'Background jobs']], ['Launch', ['Payments', 'Deployment', 'Analytics and feedback']]] },
      { slug: 'venture-ai-capstone', title: 'AI Capstone: Build, Ship and Pitch', duration: '10 weeks', price: 16999, original: 24999,
        summary: 'Build a portfolio-grade AI product with a mentor, then present it to industry reviewers.',
        tools: ['Your choice of stack', 'GitHub', 'Cloud hosting'], projects: ['A complete AI product from idea to live demo', 'Technical write-up and pitch deck'],
        outcomes: ['Own a project from idea to launch', 'Write documentation and a case study', 'Present and defend technical decisions'],
        modules: [['Idea and plan', ['Problem validation', 'Architecture and plan', 'Milestones']], ['Build', ['Sprint 1: core model', 'Sprint 2: product', 'Sprint 3: polish']], ['Ship', ['Deployment', 'Testing with users', 'Documentation']], ['Pitch and career', ['Demo day', 'Portfolio and resume', 'Interview preparation']]] },
    ],
  },
];

const paise = (/** @type {number} */ rupees) => rupees * 100;
const list = (/** @type {string[]} */ items) => items.map((x) => `- ${x}`).join('\n');

export async function seed(knex) {
  for (const [index, p] of PROGRAMMES.entries()) {
    const ids = [];
    for (const c of p.courses) {
      const description = `## About this course\n\n${c.summary}\n\n## What you will learn\n\n${list(c.outcomes)}\n\n## Projects\n\n${list(c.projects)}`;
      await knex('courses')
        .insert({
          slug: c.slug, title: c.title, summary: c.summary, description_md: description, duration: c.duration, level: p.level,
          price_paise: paise(c.price), original_price_paise: paise(c.original), outcomes: c.outcomes, prerequisites: p.requirements,
          tools: c.tools, projects: c.projects, audience: AUDIENCE[p.level], schedule: SCHEDULE[p.level], status: 'published', featured: Boolean(c.featured),
        })
        .onConflict('slug').ignore();
      const row = await knex('courses').where({ slug: c.slug }).first('id');
      ids.push(row.id);
      if (!(await knex('course_modules').where({ course_id: row.id }).first())) {
        await knex('course_modules').insert(c.modules.map(([title, lessons], i) => ({ course_id: row.id, position: i + 1, title, lessons: JSON.stringify(lessons) })));
      }
    }
    await knex('career_tracks')
      .insert({
        slug: p.slug, name: p.name, badge: p.badge, summary: p.summary, description: p.description, duration: p.duration,
        price_paise: paise(p.price), original_price_paise: paise(p.original), outcomes: p.outcomes, requirements: p.requirements,
        is_featured: true, status: 'published', sort_order: index + 1,
      })
      .onConflict('slug').ignore();
    const track = await knex('career_tracks').where({ slug: p.slug }).first('id');
    await knex('career_track_courses')
      .insert(ids.map((course_id, i) => ({ track_id: track.id, course_id, position: i + 1 })))
      .onConflict(['track_id', 'course_id']).ignore();
  }
}
