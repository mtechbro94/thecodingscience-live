/**
 * The Coding Science's three official structured AI programmes and 18 courses:
 *   1. AI Explorers (Beginner · Stage 2 · AE-101 to AE-106 · 192 hours)
 *   2. AI Innovators (Intermediate · Stage 3 · AI-201 to AI-206 · 288 hours)
 *   3. AI Architects (Advanced · Stage 4 · AA-301 to AA-306 · 360 hours)
 *
 * Generated from the official programme curriculum documents; prices default to
 * editable baseline tiers in INR (since curriculum docs specify [YOUR PRICE]) and
 * can be updated anytime from Admin -> Courses / Career Tracks.
 *
 * Safe to run on an empty or live database (ON CONFLICT DO NOTHING / idempotent).
 * Any legacy draft placeholder tracks/courses (AI Spark, AI Nexus, AI Venture) are
 * deleted when unreferenced or archived safely if historical orders reference them.
 */

export const PROGRAMMES = [
  {
    "slug": "ai-explorers",
    "name": "AI Explorers",
    "badge": "Beginner",
    "level": "beginner",
    "duration": "6 months · 192 hrs",
    "price": 14999,
    "original": 30000,
    "summary": "Six foundational 32-hour courses (192 contact hours) taking absolute beginners from digital essentials and Scratch logic to Python, Web Development, Data Science and Generative AI.",
    "description": "AI Explorers (Stage 2) is crafted for complete beginners across Jammu & Kashmir — school students Class 6+, first-time coders, and non-technical adults starting fresh. The programme runs across three 8-week terms (two courses in parallel per term, 192 contact hours total over ~6 months; every course can also be taken individually).\n\nEvery 2-hour session follows our three-step pedagogy: (1) AI off — master the core skill by hand; (2) AI on — use AI as a tutor, debugger and partner while logging prompts in an AI journal; (3) Defend it — explain, modify or fix your own work live in a short viva.",
    "outcomes": [
      "Build digital safety, computational thinking, Python, web, data and GenAI foundations",
      "Ship 18 mini-projects and 6 real-world capstones across 6 courses (192 contact hours)",
      "Practice responsible, transparent AI usage backed by AI journals and AI-off mastery checks",
      "Graduate fully prepared for AI Innovators (Intermediate) or individual tech tracks"
    ],
    "requirements": [
      "No prior coding experience required (AE-101 & AE-102 start from zero)",
      "A laptop or lab computer (4 GB+ RAM, browser + offline Python/VS Code)",
      "Term 2 & 3 courses build sequentially from AE-101 / AE-102 or a short placement check",
      "Minimum age / parental consent respected for all AI chat tools"
    ],
    "courses": [
      {
        "slug": "ae-101-ai-and-digital-essentials",
        "title": "AE-101 · AI & Digital Essentials",
        "duration": "8 weeks · 32 hrs",
        "price": 2999,
        "original": 5000,
        "featured": true,
        "summary": "Know how the tech you use every day really works. Most young people use phones and apps every day without knowing what happens inside them.",
        "description_md": "## About AI & Digital Essentials\n\nMost young people use phones and apps every day without knowing what happens inside them. This course opens the box. Learners take apart how a computer stores and processes information, how the internet moves data across the world, how cloud services and AI assistants fit in, and how to stay safe online. It ends with every learner building a practical Digital Safety Kit for a real household.\n\n**Why it matters in the AI era:** AI tools sit on top of computers, networks and data. A learner who understands files, networks, privacy and how AI \"guesses\" can use AI wisely, spot scams and deepfakes, and is ready for coding in AE-102 and AE-103.\n\n**Programme stage:** Beginner (AI Explorers, Term 1) · **Duration:** 32 hours: 8 modules × 4 hours over 8 weeks · **Format:** Offline lab, hybrid catch-up\n\n## Responsible AI-first study model\n\n- **Tools:** Claude, ChatGPT or Gemini (instructor-run for Juniors; Seniors and Adults where terms allow); Google Teachable Machine (Module 7); Microsoft Copilot in Edge for search comparison.\n\n- **How students use AI:** as an explainer (\"explain like I'm 12\"), a quiz maker for revision, and a source of examples to critique.\n\n- **How AI improves learning:** learners get many explanations of a hard idea and choose the one that clicks. Instant practice questions make revision faster.\n\n- **How they build with AI:** AI drafts sections of the Digital Safety Kit, which learners then fact-check, localise and rewrite.\n\n- **What they must understand independently:** computer parts, binary conversion, how a web page loads, and how to recognise phishing. These are tested with AI off.\n\n- **Preventing blind dependence:** Module 7 is about AI errors. Learners keep an \"AI mistakes log\" all course, and every binary conversion from AI is checked by hand.\n\n## Portfolio mini-projects & capstone: Family Digital Safety Kit\n\n- **Mini-project — My Computer Explained:** Family members don't know what's inside their devices *(Tech: Paper or Canva, labelled photos; Skills: Hardware, communication; Output: One-page illustrated poster)*\n\n- **Mini-project — Binary Pixel Postcard:** Abstract binary is hard to picture *(Tech: Graph paper, Piskel; Skills: Data representation, maths; Output: Printed postcard + digital file)*\n\n- **Mini-project — Scam Busters Booklet:** Scam SMS and UPI fraud hit local families *(Tech: Docs or Canva, AI for example generation; Skills: Cybersecurity, critical thinking; Output: 4-page booklet in English + Urdu/Hindi)*\n\n\n### Capstone: Family Digital Safety Kit\n\n- **Problem:** many households in J&K share devices, reuse passwords and fall for fake job or scholarship messages.\n\n- **Technologies:** Docs/Slides or Canva, password manager, phone settings, AI assistant (with verification).\n\n- **Features:** a device and account audit of a real household (with consent), a password and 2FA plan, a backup plan, a phone permission checklist, a scam guide, and a \"how AI can fool you\" page.\n\n- **Skills:** everything from the course, plus explaining tech to non-technical people.\n\n- **Final output:** a printed and digital kit, plus a 5-minute demo where the learner explains it to a parent or panel.\n\n## Assessment & certification\n\nShared weights apply (see Overview): labs 20%, mini-projects 30%, capstone 35%, vivas 15%. Course-specific AI-off checks: a binary conversion test, labelling computer parts, a phishing spot test (pass mark 80%), and an oral explanation of how a web page loads.\n\n*Programme weights:* Weekly labs & assignments (20%), 3 mini-projects (30%), capstone project & demo (35%), vivas & AI-off checks (15%). 60% overall and passing every AI-off check required for certification.\n\n## Career and academic benefits\n\n- Covers CBSE CT & AI digital-literacy and AI-awareness themes and supports school Computer Science / IT (Code 402) classes.\n\n- Lays the base for AE-102 to AE-106 and later networking, cloud and cybersecurity study.\n\n- Gives practical life skills that families notice: safer accounts and fewer scams.",
        "outcomes": [
          "Name the main parts of a computer and explain how input, processing, storage and output work together",
          "Manage files, folders, cloud storage and backups confidently on Windows, Linux and Android",
          "Explain in simple terms how the internet, Wi-Fi, IP addresses, DNS and web browsers work",
          "Explain binary, how text, images and sound become numbers, and what file size means",
          "Apply cybersecurity hygiene: strong passwords, two-factor authentication, phishing and scam detection, and safe app permissions",
          "Describe what AI is, how it learns from data, and why it can be wrong (hallucinations, bias)",
          "Behave as a responsible digital citizen: respect privacy and copyright, and act sensibly about screen time and wellbeing",
          "Explains clearly how computers, the internet and cloud services work",
          "Keeps their own and their family's digital life secure",
          "Uses AI tools critically and can name three ways AI can be wrong",
          "Has 3 mini-projects and 1 capstone in their portfolio"
        ],
        "prerequisites": [
          "No prior coding experience required — starts from absolute basics",
          "Curiosity to build and present weekly hands-on work"
        ],
        "tools": [
          "Windows and Ubuntu Linux",
          "Android phone settings",
          "Command prompt (ping, tracert, ipconfig)",
          "Google Drive / OneDrive",
          "Bitwarden (password manager, free)",
          "CS Unplugged binary cards",
          "Piskel (pixel art)",
          "Teachable Machine",
          "AI chat assistant (per age policy)"
        ],
        "projects": [
          "My Computer Explained: One-page illustrated poster",
          "Binary Pixel Postcard: Printed postcard + digital file",
          "Scam Busters Booklet: 4-page booklet in English + Urdu/Hindi",
          "Capstone — Family Digital Safety Kit: a printed and digital kit, plus a 5-minute demo where the learner explains it to a parent or panel."
        ],
        "audience": [
          "School students class 6+",
          "Absolute beginners",
          "Non-technical adults"
        ],
        "schedule": "Offline lab, hybrid catch-up · 2 sessions × 2h/week",
        "modules": [
          [
            "What is a computer?",
            [
              "Topics: Input-process-output; CPU, RAM, storage, GPU; types of computers (phone, laptop, server, embedded)",
              "Lab activity: Open an old desktop (supervised) and label its parts; play a \"human computer\" role-play passing instructions",
              "AI integration: Instructor asks an AI to explain RAM vs storage at three age levels; class judges which explanation is best",
              "Assignment: Photo-label the parts of a device at home (or draw it)"
            ]
          ],
          [
            "Operating systems and files",
            [
              "Topics: OS roles; Windows, Linux, Android; files, folders, extensions, paths; shortcuts",
              "Lab activity: Organise a messy folder of 60 files into a clean structure; learn 15 keyboard shortcuts in a timed race",
              "AI integration: AI suggests a folder structure; learners critique it and improve it",
              "Assignment: Clean up and back up your own school files; screenshot before and after"
            ]
          ],
          [
            "Binary and data",
            [
              "Topics: Bits and bytes; binary counting; text (ASCII/Unicode, including Urdu script), pixels, sound sampling; file sizes; compression",
              "Lab activity: Count in binary with cards; make pixel art on graph paper, then on screen; compare sizes of JPG, PNG and MP3",
              "AI integration: Ask AI to convert numbers to binary, then check it by hand; find any mistakes",
              "Assignment: Encode your name in binary and as a 16×16 pixel image"
            ]
          ],
          [
            "Networks and the internet",
            [
              "Topics: LAN vs internet; routers, Wi-Fi, IP, DNS, packets; how a web page loads; mobile data",
              "Lab activity: Packet-passing game across the room; run ping and tracert to find where a website lives",
              "AI integration: AI explains DNS with an analogy; learners write their own Kashmir-themed analogy (e.g. post office in Lal Chowk)",
              "Assignment: Draw the journey of one WhatsApp message from your phone to a friend's"
            ]
          ],
          [
            "Cloud, apps and digital tools",
            [
              "Topics: Cloud storage and computing; apps vs web apps; Google Workspace / Microsoft 365 basics; sharing permissions",
              "Lab activity: Set up a shared class drive with correct permissions; compare offline and cloud working",
              "AI integration: AI drafts a checklist for choosing a cloud service; learners check the claims on the provider sites",
              "Assignment: Create a shared folder with your family and set view/edit rights properly"
            ]
          ],
          [
            "Cybersecurity hygiene",
            [
              "Topics: Passwords and passphrases, password managers, 2FA; phishing, fake job/scholarship scams, UPI fraud; app permissions; updates",
              "Lab activity: Phishing \"spot the fake\" challenge with 20 real-style samples; audit the permissions on a phone",
              "AI integration: Use AI to generate examples of scam messages, then learners write the warning signs",
              "Assignment: Turn on 2FA for one family account (with a parent) and make a password plan"
            ]
          ],
          [
            "How AI works",
            [
              "Topics: Data, patterns and predictions; chatbots; image generators; hallucination and bias; deepfakes; when not to trust AI",
              "Lab activity: Train a \"human classifier\" with picture cards; test a chatbot with tricky questions and record its mistakes",
              "AI integration: Main AI lab: compare three AI tools on the same question; rate accuracy and cite sources",
              "Assignment: Find one AI mistake and explain why it happened"
            ]
          ],
          [
            "Digital citizenship and capstone",
            [
              "Topics: Privacy, digital footprint, copyright and Creative Commons, cyberbullying, screen-time wellbeing; capstone build and demo",
              "Lab activity: Build and present the Digital Safety Kit capstone",
              "AI integration: AI used to draft parts of the kit, with every claim verified",
              "Assignment: Capstone submission and demo"
            ]
          ]
        ]
      },
      {
        "slug": "ae-102-scratch-coding-with-ai",
        "title": "AE-102 · Scratch Coding with AI",
        "duration": "8 weeks · 32 hrs",
        "price": 2999,
        "original": 5000,
        "featured": false,
        "summary": "Break any problem into steps a computer can follow. Before learning any programming language, learners need to think like a programmer.",
        "description_md": "## About Scratch Coding with AI\n\nBefore learning any programming language, learners need to think like a programmer. This course teaches the four pillars of computational thinking (decomposition, pattern recognition, abstraction and algorithms) through puzzles, games and visual block coding in Scratch. Learners write flowcharts and pseudocode, use loops, conditions, variables and events, and learn to debug systematically. They finish by building an interactive quiz game about Kashmir.\n\n**Why it matters in the AI era:** AI can write code, but only a person who understands logic can tell whether that code is right, ask the right question, and fix it when it fails. Computational thinking is the skill CBSE now places at the centre of its CT & AI curriculum. It also transfers to maths, science and everyday decisions.\n\n**Programme stage:** Beginner (AI Explorers, Term 1) · **Duration:** 32 hours: 8 modules × 4 hours over 8 weeks · **Format:** Offline lab, with unplugged activities\n\n## Responsible AI-first study model\n\n- **Tools:** AI chat assistant (instructor-run for Juniors; Seniors and Adults per age policy); Scratch (no built-in AI); Code.org AI lessons as optional extension.\n\n- **How students use AI:** as a puzzle partner, a test-case generator and a bug explainer, never as a code writer in this course.\n\n- **How AI improves learning:** learners get instant alternative explanations, and see that AI also makes logical mistakes. Comparing their own algorithm with AI's builds confidence.\n\n- **How they build with AI:** AI helps brainstorm game ideas and drafts quiz questions; the learner designs and codes the logic.\n\n- **What they must understand independently:** designing algorithms, flowcharts, loops and conditions, tracing and debugging. All are tested by hand or in Scratch with AI off.\n\n- **Preventing blind dependence:** for every AI-produced algorithm, learners must trace it with a table before trusting it. The course includes \"AI got it wrong\" puzzles where the AI's answer fails on edge cases.\n\n## Portfolio mini-projects & capstone: \"Know Your Kashmir\" interactive quiz game\n\n- **Mini-project — Smart Traffic Light:** Model real-world decision rules *(Tech: Flowchart + Scratch; Skills: Sequence, conditions, timing; Output: Working Scratch simulation + flowchart)*\n\n- **Mini-project — Saffron Harvest Counter:** Farmers count and sort harvest by grade *(Tech: Scratch with variables and lists; Skills: Variables, lists, input, selection; Output: Interactive counting app)*\n\n- **Mini-project — Maths Practice Bot:** Students need quick arithmetic practice *(Tech: Scratch; Skills: Loops, random numbers, variables; Output: Playable practice game)*\n\n\n### Capstone: \"Know Your Kashmir\" interactive quiz game\n\n- **Problem:** young people often know little about their region's geography, history, crafts and ecology. Learning about it should be fun.\n\n- **Technologies:** Scratch, flowcharts and pseudocode, AI for drafting questions (with verification).\n\n- **Features:** at least 3 categories (places, crafts, nature), at least 20 questions, randomised order, score and lives, a timer, levels, sound and animation, and a results screen.\n\n- **Skills:** all of the course's computational thinking and Scratch skills, plus testing and presenting.\n\n- **Final output:** a published Scratch project with a design document (flowchart, test plan, sources for facts) and a live demo where classmates play it.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off checks: a written algorithm and flowchart test, a trace-table exercise, and live debugging of an unseen broken project (15 minutes).\n\n*Programme weights:* Weekly labs & assignments (20%), 3 mini-projects (30%), capstone project & demo (35%), vivas & AI-off checks (15%). 60% overall and passing every AI-off check required for certification.\n\n## Career and academic benefits\n\n- Matches CBSE's CT & AI framework for Classes 3–8 and strengthens logical reasoning for maths and Olympiads (e.g. Bebras challenge).\n\n- Builds the foundation for every later programming course.\n\n- Develops structured problem-solving that is useful in any career.",
        "outcomes": [
          "Break a complex problem into smaller sub-problems and solve them step by step",
          "Recognise patterns and generalise solutions using abstraction",
          "Express an algorithm as plain-language steps, a flowchart and pseudocode",
          "Use sequence, selection (if/else), iteration (loops), variables, events and simple lists in Scratch",
          "Trace an algorithm by hand and predict its output",
          "Debug systematically: reproduce, isolate, fix, retest",
          "Judge whether an AI-generated algorithm is correct and efficient for a simple problem",
          "Turns everyday problems into clear algorithms",
          "Builds interactive Scratch programs with loops, conditions, variables and lists",
          "Debugs systematically and tests before trusting, whether the code is their own or AI's",
          "Is ready to move to text-based Python in AE-103"
        ],
        "prerequisites": [
          "No prior coding experience required — starts from absolute basics",
          "Curiosity to build and present weekly hands-on work"
        ],
        "tools": [
          "CS Unplugged activities",
          "Scratch 3 (online and offline desktop editor)",
          "draw.io or paper for flowcharts",
          "Code.org (optional)",
          "Logic puzzle sets (Bebras-style)",
          "AI chat assistant (per age policy)"
        ],
        "projects": [
          "Smart Traffic Light: Working Scratch simulation + flowchart",
          "Saffron Harvest Counter: Interactive counting app",
          "Maths Practice Bot: Playable practice game",
          "Capstone — \"Know Your Kashmir\" interactive quiz game: a published Scratch project with a design document (flowchart, test plan, sources for facts) and a live demo where classmates play it."
        ],
        "audience": [
          "School students class 6+",
          "Absolute beginners",
          "Non-technical adults"
        ],
        "schedule": "Offline lab, with unplugged activities · 2 sessions × 2h/week",
        "modules": [
          [
            "Thinking like a computer",
            [
              "Topics: Algorithms in daily life; precise instructions; the four CT pillars",
              "Lab activity: \"Robot teacher\" game: write instructions to make tea or draw a shape, then the instructor follows them literally; fix the gaps",
              "AI integration: Ask AI for step-by-step instructions for a daily task; learners find missing or ambiguous steps",
              "Assignment: Write a 10-step algorithm for packing a school bag; test it on a family member"
            ]
          ],
          [
            "Decomposition and patterns",
            [
              "Topics: Breaking problems down; spotting patterns; abstraction (keep what matters)",
              "Lab activity: Decompose planning a school trip to Gulmarg into a task tree; spot number and shape patterns in puzzles",
              "AI integration: AI decomposes a big task; learners compare it with their own tree and merge the best parts",
              "Assignment: Decompose and pattern-spot a puzzle set (10 problems)"
            ]
          ],
          [
            "Flowcharts and pseudocode",
            [
              "Topics: Flowchart symbols; start/end, process, decision; pseudocode conventions",
              "Lab activity: Draw flowcharts for an ATM, a traffic light and grading marks; convert them to pseudocode",
              "AI integration: AI converts pseudocode to a flowchart description; learners check it against their drawing",
              "Assignment: Flowchart and pseudocode for a bus-fare calculator"
            ]
          ],
          [
            "Scratch basics: sequence and events",
            [
              "Topics: Scratch interface, sprites, stage, motion, looks, sound; events (green flag, key press)",
              "Lab activity: Animate a Dal Lake shikara scene with keyboard controls",
              "AI integration: Instructor uses AI to suggest animation ideas; learners choose and build without AI code",
              "Assignment: A 30-second animated story in Scratch"
            ]
          ],
          [
            "Loops and conditions",
            [
              "Topics: Repeat, forever, repeat-until; if, if-else; comparison and logic operators (and, or, not)",
              "Lab activity: Build a maze game with collision detection; draw geometric art with loops",
              "AI integration: AI explains why a learner's loop never stops; learners fix the bug themselves",
              "Assignment: Make a pattern-art generator using nested loops"
            ]
          ],
          [
            "Variables, input and lists",
            [
              "Topics: Variables, score and timer; ask-and-answer input; lists",
              "Lab activity: Build a scoring game with a timer and high score; build a shopping-list app with lists",
              "AI integration: AI generates 10 test cases for the game; learners run them and record which fail",
              "Assignment: Add a lives counter and levels to your game"
            ]
          ],
          [
            "Debugging and testing",
            [
              "Topics: Bug types (logic, sequence, missing condition); tracing tables; test plans",
              "Lab activity: \"Bug hunt\": fix 8 deliberately broken Scratch projects; trace algorithms with tables",
              "AI integration: Compare: learner finds a bug first, then asks AI; discuss who found it faster and who explained it better",
              "Assignment: Write a test plan and trace table for your own game"
            ]
          ],
          [
            "Capstone build and showcase",
            [
              "Topics: Planning, building, user testing, presenting",
              "Lab activity: Build, test with classmates, refine and demo the capstone quiz game",
              "AI integration: AI used to generate quiz questions, each fact-checked against a reliable source",
              "Assignment: Capstone submission and demo"
            ]
          ]
        ]
      },
      {
        "slug": "ae-103-python-with-ai-for-beginners",
        "title": "AE-103 · Python with AI for Beginners",
        "duration": "8 weeks · 32 hrs",
        "price": 2999,
        "original": 5000,
        "featured": false,
        "summary": "Write your first real programs, line by line. Python is the world's most popular language for beginners, data science and AI.",
        "description_md": "## About Python with AI for Beginners\n\nPython is the world's most popular language for beginners, data science and AI. In this course learners make the jump from Scratch blocks to typed code. They write programs that make decisions, repeat tasks, store data in lists and dictionaries, read and write files, and handle errors. Every week ends with a small working program. The course finishes with a Student Study Planner that learners can actually use.\n\n**Why it matters in the AI era:** AI coding assistants write Python constantly. Learners who can read, test and fix that code are the ones who benefit from AI rather than being misled by it. Python is also the language of AE-105 and the whole AI Innovators programme.\n\n**Programme stage:** Beginner (AI Explorers, Term 2) · **Duration:** 32 hours: 8 modules × 4 hours over 8 weeks · **Format:** Offline lab, hybrid catch-up\n\n## Responsible AI-first study model\n\n- **Tools:** Claude, ChatGPT or Gemini (Seniors and Adults per age policy; instructor-led for Juniors); Google Colab's built-in AI assistance (Seniors/Adults); Python Tutor for step-by-step visualisation.\n\n- **How students use AI:** as an error-message translator, a code reviewer, a test-case generator and a \"second opinion\" after they have written their own solution.\n\n- **How AI improves learning:** faster recovery from being stuck, and many worked examples on demand. Learners see professional-style code and learn to compare approaches.\n\n- **How they build with AI:** in Modules 7–8, AI acts as a pair programmer. The learner writes the plan, AI may suggest code, and the learner must test and explain every line they keep.\n\n- **What they must understand independently:** variables, conditions, loops, functions and lists. Learners write these from scratch in AI-off lab tests.\n\n- **Preventing blind dependence:** the \"write first, then compare\" rule; the Module 7 hidden-bugs lab; and the capstone viva, where learners must change one feature live without AI.\n\n## Portfolio mini-projects & capstone: Student Study Planner\n\n- **Mini-project — Fair Bill Splitter:** Friends and families argue over shared bills *(Tech: Python input, arithmetic, functions; Skills: Variables, functions, formatting; Output: Command-line app)*\n\n- **Mini-project — Apple Orchard Ledger:** Small orchard owners track crates sold and prices by hand *(Tech: Python lists, dictionaries, CSV; Skills: Collections, files, loops; Output: Working ledger program + sample data)*\n\n- **Mini-project — Word Quest:** Vocabulary practice is boring *(Tech: Python strings, random, files; Skills: Strings, loops, files; Output: Playable game)*\n\n\n### Capstone: Student Study Planner\n\n- **Problem:** board-exam students struggle to plan revision across subjects and track what they have done.\n\n- **Technologies:** Python, functions, dictionaries, CSV files, datetime; AI as a logged pair programmer.\n\n- **Features:** add subjects and topics with exam dates, auto-generate a daily revision schedule, mark topics done, a progress percentage per subject, reminders for the next 3 days, and save/load to file.\n\n- **Skills:** the full beginner Python toolkit, plus planning, testing and documentation.\n\n- **Final output:** a working program on GitHub with a README, a test log and an AI journal, plus a live demo with a viva where the learner adds a feature on request.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off checks: two 45-minute coding tests (after Modules 4 and 7) on unseen problems, a code-reading test (predict the output) and the capstone live-change viva.\n\n*Programme weights:* Weekly labs & assignments (20%), 3 mini-projects (30%), capstone project & demo (35%), vivas & AI-off checks (15%). 60% overall and passing every AI-off check required for certification.\n\n## Career and academic benefits\n\n- Directly supports CBSE Class 11–12 Computer Science (Python) and the Class 9–10 AI/IT syllabi.\n\n- Is the base language for data science, AI and automation.\n\n- Gives learners a first GitHub portfolio piece, which strengthens college and internship applications.",
        "outcomes": [
          "Write, run and save Python programs in an editor (Thonny) and in notebooks (Google Colab)",
          "Use variables, data types, operators, input and output correctly",
          "Control program flow with if/elif/else, for and while loops",
          "Write and call functions with parameters and return values",
          "Store and process data with lists, dictionaries and strings",
          "Read from and write to text and CSV files, and handle common errors with try/except",
          "Read AI-generated Python, predict what it does, test it and fix bugs in it",
          "Writes and debugs beginner Python programs independently",
          "Uses lists, dictionaries, functions and files to solve practical problems",
          "Treats AI code as a draft to test, not an answer to copy",
          "Is ready for AE-105 and AI-201 Python Pro"
        ],
        "prerequisites": [
          "AE-102 or a 20-minute logic test",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Python 3.12+",
          "Thonny IDE (offline)",
          "Google Colab",
          "Python Tutor (pythontutor.com)",
          "CSV files",
          "GitHub (account and upload only)",
          "AI chat assistant (per age policy)"
        ],
        "projects": [
          "Fair Bill Splitter: Command-line app",
          "Apple Orchard Ledger: Working ledger program + sample data",
          "Word Quest: Playable game",
          "Capstone — Student Study Planner: a working program on GitHub with a README, a test log and an AI journal, plus a live demo with a viva where the learner adds a feature on request."
        ],
        "audience": [
          "School students class 7+",
          "Beginners moving from block to text coding"
        ],
        "schedule": "Offline lab, hybrid catch-up · 2 sessions × 2h/week",
        "modules": [
          [
            "Hello, Python",
            [
              "Topics: Why Python; Thonny and Colab; print, comments, syntax errors; reading error messages",
              "Lab activity: Write first programs: greeting, ASCII art, a \"fortune teller\"; deliberately break code to read errors",
              "AI integration: AI explains three error messages; learners rewrite each explanation in their own words",
              "Assignment: 5 short print-based programs"
            ]
          ],
          [
            "Variables, types and input",
            [
              "Topics: int, float, str, bool; type conversion; arithmetic and string operators; input()",
              "Lab activity: Build a tip calculator, a temperature converter (°C to °F) and a rupee splitter for group outings",
              "AI integration: Ask AI for a converter, then find the input-type bug it often misses",
              "Assignment: A unit converter with 4 conversions"
            ]
          ],
          [
            "Decisions",
            [
              "Topics: if/elif/else; comparison and logical operators; nested conditions",
              "Lab activity: Build a grade calculator, a ticket-price checker for Gulmarg Gondola-style pricing tiers, and a password-strength checker",
              "AI integration: AI generates test inputs; learners predict outputs before running",
              "Assignment: Number-guessing game with hints"
            ]
          ],
          [
            "Loops",
            [
              "Topics: for with range, while, break/continue; counters and accumulators",
              "Lab activity: Times tables, a countdown timer, a sum-of-marks report, simple pattern printing",
              "AI integration: Learners write the loop first, then ask AI for a shorter version and explain the difference",
              "Assignment: Pattern printer + a guessing game with limited tries"
            ]
          ],
          [
            "Functions",
            [
              "Topics: Defining functions, parameters, return values, scope; reusing code",
              "Lab activity: Refactor earlier programs into functions; build a mini calculator library",
              "AI integration: AI reviews a function for naming and clarity; learners accept or reject each suggestion with reasons",
              "Assignment: A function library: 6 useful functions with docstrings"
            ]
          ],
          [
            "Lists, strings and dictionaries",
            [
              "Topics: Indexing, slicing, list methods; string methods; dictionaries; iterating collections",
              "Lab activity: Class marks analyser; a word counter; an English–Urdu/Kashmiri mini dictionary",
              "AI integration: AI explains list vs dictionary with examples; learners build a comparison table themselves",
              "Assignment: Contact book with add, search and delete"
            ]
          ],
          [
            "Files and errors",
            [
              "Topics: Reading/writing text and CSV; try/except; validating input",
              "Lab activity: Save game high scores to a file; read a CSV of rainfall data and compute averages",
              "AI integration: Debugging lab: AI-written code with 5 hidden bugs; learners find and fix them",
              "Assignment: Expense tracker that saves to CSV"
            ]
          ],
          [
            "Capstone build and showcase",
            [
              "Topics: Planning, pseudocode, building, testing, demo",
              "Lab activity: Build and present the Student Study Planner",
              "AI integration: AI as a pair programmer with every suggestion logged and explained",
              "Assignment: Capstone submission and demo"
            ]
          ]
        ]
      },
      {
        "slug": "ae-104-web-development-with-ai",
        "title": "AE-104 · Web Development with AI",
        "duration": "8 weeks · 32 hrs",
        "price": 2999,
        "original": 5000,
        "featured": true,
        "summary": "Turn an idea into a live site anyone can visit. Every business, school and creator needs a web presence.",
        "description_md": "## About Web Development with AI\n\nEvery business, school and creator needs a web presence. In this course learners design and code real websites using HTML, CSS and beginner JavaScript, learn the basics of good design and user experience, compare no-code builders, and publish their work live on the internet for free. The capstone is a real website for a local business or school club, built with the owner's input.\n\n**Why it matters in the AI era:** AI can generate a web page in seconds, but someone has to know whether it is accessible, works on phones, loads fast and says the right thing. Learners who understand the code underneath can direct AI tools, fix what they get wrong, and build products rather than just copy templates.\n\n**Programme stage:** Beginner (AI Explorers, Term 2) · **Duration:** 32 hours: 8 modules × 4 hours over 8 weeks · **Format:** Offline lab, hybrid catch-up\n\n## Responsible AI-first study model\n\n- **Tools:** AI chat assistant (per age policy); Canva Magic tools (Seniors/Adults); a contrast checker (WebAIM); Lighthouse in Chrome for performance and accessibility audits.\n\n- **How students use AI:** to explain code, suggest colour palettes and wording, draft alt text, and review accessibility.\n\n- **How AI improves learning:** learners can ask \"why does this layout break?\" and get a guided answer quickly. AI also shows several design alternatives to compare.\n\n- **How they build with AI:** in the capstone, AI drafts copy and boilerplate. The learner owns the structure, layout and final code, and documents what AI produced.\n\n- **What they must understand independently:** HTML structure, CSS box model and Flexbox, how to make a page responsive, and how to publish. These are tested with AI off.\n\n- **Preventing blind dependence:** Module 4's \"break the AI layout\" lab; Lighthouse audits of any AI-generated page; and a viva in which learners explain and change their own CSS live.\n\n## Portfolio mini-projects & capstone: Live website for a local business or school club\n\n- **Mini-project — Digital Portfolio:** Learners need somewhere to show their work *(Tech: HTML, CSS, GitHub Pages; Skills: Structure, styling, publishing; Output: Live personal site (used for all later courses))*\n\n- **Mini-project — Kashmir Craft Showcase:** Artisans (Pashmina, papier-mâché, walnut-wood) lack an online presence *(Tech: HTML, CSS Grid, JS gallery; Skills: Layout, images, content writing; Output: One-page showcase site)*\n\n- **Mini-project — School Event Page:** School events are announced on paper only *(Tech: HTML forms, JS; Skills: Forms, JS events, DOM; Output: Interactive event page)*\n\n\n### Capstone: Live website for a local business or school club\n\n- **Problem:** many small businesses (a bakery, homestay, tailor, coaching centre) and school clubs in J&K have no website, so customers can't find them.\n\n- **Technologies:** HTML, CSS, JavaScript, Figma, GitHub Pages; AI for content drafts and audits.\n\n- **Features:** at least 4 pages (Home, About, Services/Products, Contact); a responsive layout; a contact form or WhatsApp click-to-chat; a Google Maps embed; a Lighthouse accessibility score of 90+; content approved by the client.\n\n- **Skills:** the full front-end beginner toolkit, plus client communication and project delivery.\n\n- **Final output:** a live website handed over to the client, plus a short case study (problem, design, before/after) and a demo.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off checks: build a page from a design mock in 60 minutes; fix a broken responsive layout; and a viva explaining your capstone's code. Client feedback counts toward the capstone grade.\n\n*Programme weights:* Weekly labs & assignments (20%), 3 mini-projects (30%), capstone project & demo (35%), vivas & AI-off checks (15%). 60% overall and passing every AI-off check required for certification.\n\n## Career and academic benefits\n\n- Supports school IT (Code 402) and Computer Applications syllabi.\n\n- Is an early step toward front-end development, UI/UX and digital marketing careers.\n\n- Gives learners a live client project, which makes strong evidence for applications, freelancing or a family business.",
        "outcomes": [
          "Explain how websites work: browsers, servers, URLs, hosting and domains",
          "Structure content with semantic HTML (headings, lists, links, images, tables, forms)",
          "Style pages with CSS: colours, fonts, the box model, Flexbox and responsive layouts",
          "Add simple interactivity with JavaScript: events, changing content, basic form checks",
          "Apply basic UI/UX and accessibility principles (contrast, alt text, readable layouts)",
          "Plan a site with a sitemap and wireframe, and gather feedback from a real user",
          "Publish a site on GitHub Pages and judge AI-generated web code for errors and accessibility",
          "Builds and publishes responsive, accessible websites from scratch",
          "Works with a real client from brief to launch",
          "Uses AI to speed up content and design while keeping control of the code",
          "Is ready for AI-203 Full Stack Forge"
        ],
        "prerequisites": [
          "AE-101 (or basic computer confidence)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "VS Code with Live Server",
          "HTML5, CSS3, JavaScript",
          "Chrome DevTools and Lighthouse",
          "Figma (free)",
          "Git and GitHub Pages",
          "Google Sites / Canva Sites (no-code comparison)",
          "WebAIM contrast checker",
          "AI chat assistant (per age policy)"
        ],
        "projects": [
          "Digital Portfolio: Live personal site (used for all later courses)",
          "Kashmir Craft Showcase: One-page showcase site",
          "School Event Page: Interactive event page",
          "Capstone — Live website for a local business or school club: a live website handed over to the client, plus a short case study (problem, design, before/after) and a demo."
        ],
        "audience": [
          "School students class 6+",
          "Beginners",
          "Small-business owners and creators"
        ],
        "schedule": "Offline lab, hybrid catch-up · 2 sessions × 2h/week",
        "modules": [
          [
            "How the web works",
            [
              "Topics: Clients and servers, URLs, hosting, domains; inspecting pages with DevTools",
              "Lab activity: Use browser DevTools to change the text on a news site (locally) and see how pages are built",
              "AI integration: AI explains what each part of a URL means; learners verify with real examples",
              "Assignment: Map the structure of 3 favourite websites"
            ]
          ],
          [
            "HTML structure",
            [
              "Topics: Tags, elements, attributes; headings, paragraphs, lists, links, images; semantic tags",
              "Lab activity: Build an \"About Me\" page from scratch in VS Code",
              "AI integration: AI suggests a semantic structure; learners compare it with their own and justify differences",
              "Assignment: A personal profile page with 5 sections"
            ]
          ],
          [
            "CSS styling",
            [
              "Topics: Selectors, colours, fonts, the box model, borders, spacing",
              "Lab activity: Style the profile page; recreate a given poster design in CSS",
              "AI integration: AI generates a colour palette; learners test its contrast with a checker",
              "Assignment: Restyle the page in two contrasting themes"
            ]
          ],
          [
            "Layout and responsive design",
            [
              "Topics: Flexbox, basic Grid, media queries, mobile-first thinking",
              "Lab activity: Make a 3-column gallery that collapses to 1 column on phones; test on real phones",
              "AI integration: AI writes a layout; learners find where it breaks on small screens and fix it",
              "Assignment: A responsive photo gallery of Kashmir's seasons (own or Creative Commons photos)"
            ]
          ],
          [
            "Design and UX",
            [
              "Topics: Wireframes, visual hierarchy, typography, accessibility (WCAG basics), user feedback",
              "Lab activity: Interview a classmate as a \"user\", wireframe on paper, then in Figma",
              "AI integration: AI critiques a wireframe; learners decide which feedback to apply",
              "Assignment: Wireframe and sitemap for the capstone site"
            ]
          ],
          [
            "Forms and JavaScript basics",
            [
              "Topics: Forms and inputs; JS variables, events, DOM changes; simple validation",
              "Lab activity: Build a contact form that checks inputs; a dark-mode button; an image slider",
              "AI integration: AI explains each JS line; learners rewrite one feature without AI",
              "Assignment: An interactive FAQ (click to open answers)"
            ]
          ],
          [
            "No-code tools and publishing",
            [
              "Topics: No-code builders (Google Sites, Canva Sites); Git basics; GitHub Pages",
              "Lab activity: Publish the gallery on GitHub Pages; build the same page in a no-code tool and compare",
              "AI integration: AI helps write a README; learners check every instruction works",
              "Assignment: Live link to a published site"
            ]
          ],
          [
            "Capstone build and launch",
            [
              "Topics: Content gathering, build, testing (phones, accessibility), launch, demo",
              "Lab activity: Build, test and launch the capstone with the client's approval",
              "AI integration: AI drafts content and alt text, edited and approved by the learner and the client",
              "Assignment: Capstone launch and demo"
            ]
          ]
        ]
      },
      {
        "slug": "ae-105-data-science-for-beginners",
        "title": "AE-105 · Data Science for Beginners",
        "duration": "8 weeks · 32 hrs",
        "price": 2999,
        "original": 5000,
        "featured": false,
        "summary": "Find the story hidden in numbers. Data is everywhere: exam marks, cricket scores, weather, prices at the mandi.",
        "description_md": "## About Data Science for Beginners\n\nData is everywhere: exam marks, cricket scores, weather, prices at the mandi. In this course learners become data detectives. They design surveys, collect and clean data, analyse it with spreadsheets, build clear charts and simple dashboards, and tell honest stories with numbers. In the last third they discover how machines learn from data by training their own image classifier, with no coding needed, and see first-hand why bad data makes bad AI.\n\n**Why it matters in the AI era:** every AI system is built on data. People who can question data (where it came from, what is missing, whether a chart is misleading) are the ones who can use AI responsibly. This course is also the stepping stone to AI-204 Data Vault and AI-205 ML Studio.\n\n**Programme stage:** Beginner (AI Explorers, Term 3) · **Duration:** 32 hours: 8 modules × 4 hours over 8 weeks · **Format:** Offline lab, hybrid catch-up\n\n## Responsible AI-first study model\n\n- **Tools:** AI chat assistant (per age policy); Google Sheets \"Help me organise\" / Excel Copilot (Adults where available); Google Teachable Machine; Gemini in Sheets as an optional comparison.\n\n- **How students use AI:** to suggest formulas, explain statistics simply, review survey wording for bias, and suggest chart types.\n\n- **How AI improves learning:** learners spend less time stuck on formula syntax and more on asking good questions of the data.\n\n- **How they build with AI:** Teachable Machine lets learners build a real image classifier, and AI assistants help draft the final data story.\n\n- **What they must understand independently:** cleaning, core formulas, choosing charts and calculating accuracy. These are tested with AI off.\n\n- **Preventing blind dependence:** \"test the formula on known values\" before use; a lab where AI's chart summary contains a wrong number that learners must catch; every figure in the capstone traced back to its cell.\n\n## Portfolio mini-projects & capstone: Community Survey Analysis + Apple Leaf Health Classifier\n\n- **Mini-project — My Habit Tracker:** Students don't know how they actually spend their time *(Tech: Google Sheets, charts; Skills: Data collection, formulas, charts; Output: Sheet + 1-page reflection)*\n\n- **Mini-project — Tourism Season Insights:** Homestays and shops need to plan for peak months *(Tech: Sheets, pivot tables, charts on public tourism data; Skills: Analysis, pivots, storytelling; Output: Infographic for local businesses)*\n\n- **Mini-project — Gesture or Sound Classifier:** AI feels like magic until you build one *(Tech: Teachable Machine; Skills: ML intuition, testing; Output: Working model + accuracy report)*\n\n\n### Capstone: Community Survey Analysis + Apple Leaf Health Classifier\n\n- **Problem:** decisions in schools and communities are often made without data. Orchard farmers in Kashmir lose crops to scab and other leaf diseases that are spotted too late.\n\n- **Technologies:** Google Forms, Sheets/Excel, Looker Studio, Teachable Machine; AI for drafting (with verification).\n\n- **Features:** Part A is a real survey (at least 50 responses) on a local issue (e.g. waste, commute, screen time), cleaned and analysed, with a dashboard. Part B is an image classifier that sorts healthy and diseased apple leaves, tested on unseen images, with accuracy and limitations explained. (The classifier is a learning demo, not a diagnostic tool.)\n\n- **Skills:** the complete data-literacy cycle (question, collect, clean, analyse, visualise, conclude), plus beginner ML and ethics.\n\n- **Final output:** a dashboard, a classifier demo and a 5-minute data-story presentation, including what the data cannot tell us.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off checks: a data-cleaning practical, a formula test, a \"spot the misleading chart\" test and an accuracy calculation by hand.\n\n*Programme weights:* Weekly labs & assignments (20%), 3 mini-projects (30%), capstone project & demo (35%), vivas & AI-off checks (15%). 60% overall and passing every AI-off check required for certification.\n\n## Career and academic benefits\n\n- Supports maths (statistics), economics, geography and the CBSE AI curriculum's data-literacy strand.\n\n- Leads toward data analyst, business analyst and research careers.\n\n- Spreadsheet and dashboard skills are useful immediately in school projects and family businesses.",
        "outcomes": [
          "Explain what data is, the types of data, and how it is collected (surveys, sensors, records)",
          "Design a fair survey and collect data ethically, with consent",
          "Clean and organise data in a spreadsheet: sort, filter, remove duplicates, fix formats",
          "Use formulas and functions (SUM, AVERAGE, COUNTIF, IF, VLOOKUP/XLOOKUP) and pivot tables",
          "Choose the right chart for the question, build it, and spot misleading charts",
          "Explain how machine learning learns from labelled examples, and train and test a simple model",
          "Identify bias, privacy risks and errors in data and AI outputs",
          "Collects, cleans and analyses data in spreadsheets confidently",
          "Builds clear, honest charts and dashboards",
          "Explains how ML learns from data and why data quality and bias matter",
          "Is ready for AI-204 Data Vault and AI-205 ML Studio"
        ],
        "prerequisites": [
          "AE-101 (AE-103 helpful but not required)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Google Sheets and Microsoft Excel",
          "Google Forms",
          "Looker Studio (free)",
          "Google Teachable Machine",
          "Public datasets (data.gov.in, J&K Economic Survey tables, IMD weather summaries, PlantVillage leaf images)",
          "Canva for infographics",
          "AI chat assistant (per age policy)"
        ],
        "projects": [
          "My Habit Tracker: Sheet + 1-page reflection",
          "Tourism Season Insights: Infographic for local businesses",
          "Gesture or Sound Classifier: Working model + accuracy report",
          "Capstone — Community Survey Analysis + Apple Leaf Health Classifier: a dashboard, a classifier demo and a 5-minute data-story presentation, including what the data cannot tell us."
        ],
        "audience": [
          "School students class 6+",
          "Beginners",
          "Adults who work with records"
        ],
        "schedule": "Offline lab, hybrid catch-up · 2 sessions × 2h/week",
        "modules": [
          [
            "What is data?",
            [
              "Topics: Data vs information; types (numbers, text, categories, dates); sources; data in daily life",
              "Lab activity: Data hunt: list 30 data points from one day; classify them by type",
              "AI integration: AI suggests data sources for a question; learners judge which are reliable",
              "Assignment: Track one personal habit for a week (sleep, steps, study time)"
            ]
          ],
          [
            "Collecting data",
            [
              "Topics: Questions; survey design; sampling; bias in questions; consent and privacy",
              "Lab activity: Design a Google Form survey on students' commute or study habits; run it across classes",
              "AI integration: AI reviews survey questions for bias; learners decide which changes to make",
              "Assignment: Collect at least 50 survey responses"
            ]
          ],
          [
            "Spreadsheet essentials",
            [
              "Topics: Cells, ranges, formatting; sort, filter; data cleaning (duplicates, typos, blanks)",
              "Lab activity: Clean a deliberately messy dataset of 300 rows (spelling variants of district names, missing values)",
              "AI integration: AI explains a cleaning step; learners do it by hand and check counts",
              "Assignment: Clean your own survey data and write a cleaning log"
            ]
          ],
          [
            "Formulas and analysis",
            [
              "Topics: SUM, AVERAGE, MIN/MAX, COUNTIF, IF, XLOOKUP; percentages; pivot tables",
              "Lab activity: Analyse J&K tourist-arrival or rainfall data (from public sources): monthly averages, best and worst months",
              "AI integration: AI writes a formula; learners test it on known values before using it",
              "Assignment: 10 analysis questions answered from one dataset"
            ]
          ],
          [
            "Charts and storytelling",
            [
              "Topics: Bar, line, pie, scatter; choosing charts; misleading charts; data stories",
              "Lab activity: Rebuild 5 misleading charts honestly; build a one-page infographic",
              "AI integration: AI suggests a chart type; learners argue for or against it",
              "Assignment: An infographic on your survey results"
            ]
          ],
          [
            "Dashboards",
            [
              "Topics: Combining charts; Looker Studio or Excel dashboards; filters; audience",
              "Lab activity: Build an interactive class-performance dashboard with anonymised sample data",
              "AI integration: AI drafts dashboard text; learners check every number against the data",
              "Assignment: A 1-page dashboard with 3 charts and a filter"
            ]
          ],
          [
            "How machines learn",
            [
              "Topics: Labelled data, training, testing, accuracy; classification; overfitting (intuition)",
              "Lab activity: Train a Teachable Machine model on healthy vs diseased apple leaf photos (public datasets); test with new images; record accuracy",
              "AI integration: AI explains confusion matrices simply; learners compute accuracy by hand",
              "Assignment: Improve your model's accuracy and explain what changed"
            ]
          ],
          [
            "Data ethics and capstone",
            [
              "Topics: Bias in data and AI; privacy; consent; capstone build and presentation",
              "Lab activity: Build and present the capstone analysis and classifier",
              "AI integration: AI used for drafting the report, with every figure checked",
              "Assignment: Capstone submission and demo"
            ]
          ]
        ]
      },
      {
        "slug": "ae-106-generative-ai-tools-and-prompt-engineering",
        "title": "AE-106 · Generative AI Tools & Prompt Engineering",
        "duration": "8 weeks · 32 hrs",
        "price": 2999,
        "original": 5000,
        "featured": false,
        "summary": "Research, write, design and present with AI as your co-creator. This is the programme's only course dedicated to AI-powered content creation, so it covers the whole creative workflow in one place.",
        "description_md": "## About Generative AI Tools & Prompt Engineering\n\nThis is the programme's only course dedicated to AI-powered content creation, so it covers the whole creative workflow in one place. Learners use AI to take smarter notes, research with verified sources, build presentations, create images and short videos, write documents, tell digital stories, and organise their work. Throughout, they learn to prompt well, check facts, respect copyright and keep their own voice. The capstone is a multimedia digital story on a J&K theme.\n\n**Why it matters in the AI era:** AI content tools are now standard in schools and workplaces. The advantage goes to people who use them with judgement: they produce better work faster, check what AI gets wrong, credit sources honestly, and add the human creativity AI lacks.\n\n**Programme stage:** Beginner (AI Explorers, Term 3) · **Duration:** 32 hours: 8 modules × 4 hours over 8 weeks · **Format:** Offline lab, hybrid catch-up\n\n## Responsible AI-first study model\n\n- **Tools (choose by age policy and availability; at least one free option for each):** Claude / ChatGPT / Gemini (writing and research); NotebookLM (source-grounded notes); Perplexity (cited search); Gamma or Canva (slides); Canva AI, Adobe Firefly or Microsoft Designer (images); CapCut or Clipchamp (video editing); Google Docs / Microsoft 365 with AI features (documents); Google Calendar / Todoist (productivity).\n\n- **How students use AI:** as a research assistant, a drafting partner, a designer and an editor, always followed by human review.\n\n- **How AI improves learning:** learners spend less time on formatting and first drafts and more on ideas, structure, accuracy and audience.\n\n- **How they build with AI:** every product (notes, deck, poster, video, story) is made with AI help and is then verified, edited and credited.\n\n- **What they must understand independently:** story structure, design principles, source evaluation and the ethics rules. These are tested with AI off (for example, outlining a presentation on paper, evaluating sources without AI).\n\n- **Preventing blind dependence:** a \"verify or delete\" rule for every fact; a required AI-use statement on every product; at least 30% of each product changed by the learner (shown through version history); and a viva on the choices made.\n\n## Portfolio mini-projects & capstone: Multimedia digital story on a J&K theme\n\n- **Mini-project — Smart Study Pack:** Students waste time making revision material *(Tech: AI chat, NotebookLM, flashcard tools; Skills: Summarising, verification; Output: Study pack for one exam chapter)*\n\n- **Mini-project — Event Promo Kit:** School and community events are poorly promoted *(Tech: Canva AI, image generator, AI writing; Skills: Design, copywriting, image prompting; Output: Complete promo kit)*\n\n- **Mini-project — Explainer Video:** Complex topics (e.g. climate change in the Himalayas) are hard to explain *(Tech: AI script tools, CapCut/Clipchamp, AI voice; Skills: Scripting, editing, verification; Output: Published 60-second video)*\n\n\n### Capstone: Multimedia digital story on a J&K theme\n\n- **Problem:** stories of local heritage, crafts, environment and people are under-told online, or told inaccurately.\n\n- **Technologies:** AI research and writing tools, slide and image generators, video editor, audio tools.\n\n- **Features:** a verified research brief (at least 5 sources), a narrative script, an illustrated deck (8–12 slides), a 2–3 minute video with captions in English plus Urdu or Hindi, original voice narration, an AI-use statement and a credits slide.\n\n- **Skills:** the full AI content workflow with verification, storytelling and ethics.\n\n- **Final output:** a digital story package screened at the class film festival and published on the learner's portfolio.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off checks: a source-evaluation test, a paper storyboard and presentation outline, a hallucination-detection exercise and a viva on the creative and ethical choices in the capstone. Missing or false AI-use statements mean the work is not graded.\n\n*Programme weights:* Weekly labs & assignments (20%), 3 mini-projects (30%), capstone project & demo (35%), vivas & AI-off checks (15%). 60% overall and passing every AI-off check required for certification.\n\n## Career and academic benefits\n\n- Gives an immediate boost to schoolwork, projects and presentations.\n\n- Builds skills for content creation, digital marketing, media and communication careers.\n\n- Gives teachers and professionals a practical toolkit, which also makes this course suitable for teacher-training and corporate batches.",
        "outcomes": [
          "Write clear, structured prompts (role, task, context, format, constraints) and refine them iteratively",
          "Use AI to summarise, take notes and build study aids from their own materials",
          "Research with AI while verifying every claim against reliable sources and citing them",
          "Create presentations, documents, images and short videos with AI tools, edited to a professional standard",
          "Plan and produce a digital story with a clear narrative, visuals and voice",
          "Organise tasks and time with AI productivity tools",
          "Apply AI ethics: honesty about AI use, copyright, deepfakes, privacy and academic integrity",
          "Produces high-quality notes, decks, images, videos and documents with AI, faster and better",
          "Verifies facts and cites sources by habit",
          "Uses AI ethically and discloses its use honestly",
          "Has a portfolio of creative work in several media"
        ],
        "prerequisites": [
          "AE-101 (or basic computer confidence)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "See the tool list above, plus Google Docs/Slides or Microsoft Word/PowerPoint",
          "Canva (Education accounts for schools)",
          "CapCut or Clipchamp",
          "Audacity (audio)",
          "Zotero or manual citation templates",
          "Creative Commons search"
        ],
        "projects": [
          "Smart Study Pack: Study pack for one exam chapter",
          "Event Promo Kit: Complete promo kit",
          "Explainer Video: Published 60-second video",
          "Capstone — Multimedia digital story on a J&K theme: a digital story package screened at the class film festival and published on the learner's portfolio."
        ],
        "audience": [
          "School and college students",
          "Teachers",
          "Professionals",
          "Creators",
          "Non-technical learners"
        ],
        "schedule": "Offline lab, hybrid catch-up · 2 sessions × 2h/week",
        "modules": [
          [
            "Prompting fundamentals",
            [
              "Topics: How generative AI works (simply); prompt patterns; iteration; what AI should not be asked",
              "Lab activity: Rewrite 10 weak prompts and compare outputs; build a personal prompt library",
              "AI integration: Side-by-side test of the same prompt in two AI tools; learners score the outputs",
              "Assignment: A 15-prompt personal library with notes on what worked"
            ]
          ],
          [
            "AI-assisted notes and study",
            [
              "Topics: Summaries, mind maps, flashcards, quizzes from your own notes or textbook chapters",
              "Lab activity: Turn a science chapter into notes, a mind map and 20 flashcards; check every point against the textbook",
              "AI integration: NotebookLM-style \"chat with your sources\"; learners mark any claim not in the source",
              "Assignment: A complete study pack for one chapter"
            ]
          ],
          [
            "Research with verification",
            [
              "Topics: Search vs AI answers; source credibility; lateral reading; citations; hallucinated references",
              "Lab activity: Research the history of Kashmiri papier-mâché or the Dal Lake ecosystem; verify each fact in two sources",
              "AI integration: AI research tools with citations; learners check whether each cited source exists and says what is claimed",
              "Assignment: A 1-page research brief with 5 verified citations"
            ]
          ],
          [
            "Presentations and PPTs",
            [
              "Topics: Story structure for slides; design principles; AI slide generators; speaking notes",
              "Lab activity: Build a 10-slide deck with AI, then redesign it by hand for clarity and the audience",
              "AI integration: AI generates the first draft; learners cut, restructure and fact-check",
              "Assignment: A 10-slide deck + a 3-minute talk"
            ]
          ],
          [
            "Image creation and design",
            [
              "Topics: Text-to-image prompting; editing; style; copyright and Creative Commons; spotting AI images",
              "Lab activity: Design a poster and social post for a school event; detect AI images in a quiz",
              "AI integration: Image generators and Canva AI; learners document prompts and edits",
              "Assignment: A poster + 3 social-media graphics"
            ]
          ],
          [
            "Video and audio creation",
            [
              "Topics: Scripting; storyboarding; AI voice and video tools; editing; captions; deepfake awareness",
              "Lab activity: Script, storyboard and edit a 60-second explainer video with captions",
              "AI integration: AI drafts the script and voice-over; the learner records their own voice for at least part of it",
              "Assignment: A 60-second explainer video"
            ]
          ],
          [
            "Documents, storytelling and productivity",
            [
              "Topics: Reports, letters and CVs with AI; digital storytelling structure; task and calendar tools; focus methods",
              "Lab activity: Draft and edit a formal letter and a CV; plan a week with an AI planner; outline the capstone story",
              "AI integration: AI drafts, then the learner edits; tracked changes show what the human changed",
              "Assignment: Polished CV + capstone storyboard"
            ]
          ],
          [
            "Ethics and capstone",
            [
              "Topics: Academic integrity, AI disclosure, privacy, deepfakes, misinformation; capstone production and screening",
              "Lab activity: Produce and present the capstone at a class \"film festival\"",
              "AI integration: Full AI-assisted workflow with an AI-use statement",
              "Assignment: Capstone submission and screening"
            ]
          ]
        ]
      }
    ]
  },
  {
    "slug": "ai-innovators",
    "name": "AI Innovators",
    "badge": "Intermediate",
    "level": "intermediate",
    "duration": "9 months · 288 hrs",
    "price": 24999,
    "original": 50000,
    "summary": "Six 48-hour engineering courses (288 contact hours) turning Python foundations into strong DSA, Full Stack Web, SQL & Data Analytics, Machine Learning and GenAI apps.",
    "description": "AI Innovators (Stage 3) bridges learners from beginner coding into practical software, data and machine learning engineering. Designed for Class 9–12 students, undergraduates (BCA, BSc, BTech, BBA) and AI Explorers graduates, the programme runs over three 12-week terms (two courses in parallel per term, 288 contact hours total over ~9 months).\n\nGraduated AI usage: in Weeks 1–4 of every course, AI acts strictly as explainer and code reviewer while you write core solutions yourself; in Weeks 5–12, you work with AI coding assistants (Copilot, Claude, Gemini) like a professional engineer — tested by weekly AI-off quizzes and a live architecture viva.",
    "outcomes": [
      "Write clean, tested Python, master DSA & complexity, and ship full-stack web apps",
      "Analyze datasets with SQL, pandas and GenAI, then build & deploy ML models in Streamlit",
      "Integrate LLM APIs, structured outputs, basic RAG and multi-step GenAI workflows",
      "Graduate with GitHub portfolios, deployed capstones and readiness for AI Architects"
    ],
    "requirements": [
      "Python foundations (AE-103 Python with AI for Beginners or an entry placement test)",
      "Personal laptop (8 GB RAM recommended) with Git, VS Code, Python 3.11+ & Node.js LTS",
      "High-school algebra and basic web familiarity for Full Stack & ML courses"
    ],
    "courses": [
      {
        "slug": "ai-201-python-programming-with-ai",
        "title": "AI-201 · Python Programming with AI",
        "duration": "12 weeks · 48 hrs",
        "price": 4999,
        "original": 8499,
        "featured": true,
        "summary": "Code like an engineer, not just a student. Writing code that works once is not the same as writing software.",
        "description_md": "## About Python Programming with AI\n\nWriting code that works once is not the same as writing software. This course takes learners from beginner Python to professional habits: object-oriented design, modules and packages, error handling, automated tests, Git and GitHub collaboration, working with APIs and JSON, and building command-line tools. From week 5, learners pair-program with AI coding assistants, and review, test and defend every line the AI writes.\n\n**Why it matters in the AI era:** AI coding assistants now generate much of the code in the industry. Employers need engineers who can structure projects, write tests, review AI output and collaborate through Git. This course builds that judgement, and every later course in the programme depends on it.\n\n**Programme stage:** Intermediate (AI Innovators) · **Duration:** 48 hours: 12 modules × 4 hours over 12 weeks · **Format:** Offline lab + hybrid\n\n## Responsible AI-first study model\n\n- **Tools:** GitHub Copilot (student plan), Claude / ChatGPT / Gemini, AI features in VS Code; pytest-cov for verification.\n\n- **How students use AI:** Error translation and code review in weeks 1–4; pair programming, test generation and refactoring from week 5.\n\n- **How AI improves learning:** Learners get fast feedback on style and structure and see several solutions to compare.\n\n- **How they build with AI:** AI drafts boilerplate, tests and documentation; the learner designs, decides and verifies.\n\n- **What they must understand independently:** Functions, classes, tests and Git workflow, all checked in AI-off quizzes and live vivas.\n\n- **Preventing blind dependence:** Tests-first rule, explain-the-diff reviews and two seeded-bug labs (an off-by-one error and missing error handling in AI code).\n\n## Portfolio mini-projects & capstone: Open-Source-Style Toolkit\n\n- **Mini-project — Smart Inventory CLI:** Small shops track stock on paper *(Tech: Python OOP, JSON, Typer; Skills: OOP, files, CLI; Output: Installable command-line app)*\n\n- **Mini-project — District Weather Bot:** Farmers and travellers need quick local forecasts *(Tech: requests, public weather API, pytest; Skills: APIs, errors, tests; Output: Tested API client)*\n\n- **Mini-project — Open-Source Contribution:** Learners rarely collaborate on real code *(Tech: Git, GitHub, a beginner-friendly repo; Skills: Collaboration, Git; Output: A merged or reviewed PR)*\n\n\n### Capstone: Open-Source-Style Toolkit\n\n- **Problem:** Local NGOs and schools need simple tools (attendance, fee reminders, report generation) but cannot afford custom software.\n\n- **Technologies:** Python packages, OOP, pytest, GitHub Actions (CI), Typer.\n\n- **Features:** Modular package, CLI, at least 80% test coverage, CI badge, README, contribution guide, changelog.\n\n- **Skills:** Software design, testing, Git, documentation.\n\n- **Final output:** A public GitHub repo with a release, tests passing in CI, and a live demo.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off checks: write a class hierarchy on paper; write tests for an unseen function; resolve a Git conflict live.\n\n*Programme weights:* Weekly labs & PRs (15%), weekly AI-off quizzes (10%), 3 mini-projects (30%), capstone project & code review (35%), capstone viva (10%). Open-book & AI-off rules strictly enforced.\n\n## Career and academic benefits\n\n- Matches CBSE Class 12 CS and first-year BTech/BCA programming.\n\n- Directly hireable habits: Git, tests, reviews.\n\n- Foundation for DSA, full stack, data and AI courses.",
        "outcomes": [
          "Design programs with functions, classes, inheritance and composition",
          "Organise code into modules and packages with virtual environments",
          "Handle errors and validate input robustly",
          "Write unit tests with pytest and practise test-first development",
          "Use Git branching, pull requests and code review on GitHub",
          "Consume REST APIs and work with JSON, CSV and files",
          "Use AI coding assistants productively, and review and test their output",
          "Writes clean, tested, modular Python",
          "Collaborates through Git, PRs and code review",
          "Uses AI as a pair programmer without losing control",
          "Has a public, CI-tested project on GitHub"
        ],
        "prerequisites": [
          "AE-103 or entry test",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Python 3.12",
          "VS Code",
          "Git & GitHub",
          "pytest",
          "requests",
          "Typer / argparse",
          "GitHub Copilot",
          "Claude / ChatGPT"
        ],
        "projects": [
          "Smart Inventory CLI: Installable command-line app",
          "District Weather Bot: Tested API client",
          "Open-Source Contribution: A merged or reviewed PR",
          "Capstone — Open-Source-Style Toolkit: A public GitHub repo with a release, tests passing in CI, and a live demo."
        ],
        "audience": [
          "Class 9–12 students",
          "Undergraduates",
          "Ai explorers graduates"
        ],
        "schedule": "Offline lab + hybrid · 2 sessions × 2h/week",
        "modules": [
          [
            "Python refresh & clean code",
            [
              "Topics: Core syntax recap; PEP 8 and naming; Reading others’ code",
              "Lab activity: Refactor a messy 200-line script",
              "AI integration: AI explains the script; learner refactors by hand",
              "Assignment: Clean-up PR of a given repo"
            ]
          ],
          [
            "Functions in depth",
            [
              "Topics: Args, kwargs, defaults; Lambdas, map, filter; Docstrings and type hints",
              "Lab activity: Build a text-processing toolkit",
              "AI integration: AI reviews type hints; learner accepts or rejects",
              "Assignment: Utility module with docstrings"
            ]
          ],
          [
            "Data structures in practice",
            [
              "Topics: Lists, tuples, sets, dicts; Comprehensions; collections module",
              "Lab activity: Analyse a mandi price dataset in pure Python",
              "AI integration: AI suggests comprehensions; learner benchmarks them",
              "Assignment: Inventory manager"
            ]
          ],
          [
            "Files, errors & logging",
            [
              "Topics: File I/O, CSV, JSON; try/except/finally, custom errors; logging module",
              "Lab activity: Robust file converter with logging",
              "AI integration: AI generates edge-case files to break the tool",
              "Assignment: Error-proof CSV cleaner"
            ]
          ],
          [
            "Object-oriented programming I",
            [
              "Topics: Classes and objects; Attributes, methods, init; Encapsulation",
              "Lab activity: Model a school library system",
              "AI integration: AI drafts class diagrams; learner critiques",
              "Assignment: Library classes with tests"
            ]
          ],
          [
            "OOP II & design",
            [
              "Topics: Inheritance and composition; Dunder methods; Simple design patterns",
              "Lab activity: Extend the library with members and fines",
              "AI integration: AI pair programmer for new features",
              "Assignment: Feature PR with review"
            ]
          ],
          [
            "Modules, packages & environments",
            [
              "Topics: Imports and packages; venv and pip; requirements files",
              "Lab activity: Package the toolkit and install it",
              "AI integration: AI writes setup files; learner verifies install",
              "Assignment: Installable package"
            ]
          ],
          [
            "Testing with pytest",
            [
              "Topics: Unit tests and asserts; Fixtures and parametrise; Test-first development",
              "Lab activity: Write tests, then the code to pass them",
              "AI integration: AI proposes extra test cases; learner adds the valid ones",
              "Assignment: 80% test coverage on a module"
            ]
          ],
          [
            "Git & GitHub collaboration",
            [
              "Topics: Branches and merges; Pull requests and reviews; Resolving conflicts",
              "Lab activity: Team repo with deliberate merge conflicts",
              "AI integration: AI explains conflicts; team resolves them",
              "Assignment: Reviewed PRs on a team repo"
            ]
          ],
          [
            "APIs & JSON",
            [
              "Topics: HTTP basics and REST; requests library; Rate limits and errors",
              "Lab activity: Weather and air-quality fetcher for J&K districts",
              "AI integration: AI writes API code; learner finds missing error handling",
              "Assignment: API client with tests"
            ]
          ],
          [
            "CLI tools & automation",
            [
              "Topics: argparse / Typer; Automating file and web tasks; Scheduling scripts",
              "Lab activity: Automate a weekly report",
              "AI integration: Agentic AI edits on a branch, reviewed line by line",
              "Assignment: Automation script"
            ]
          ],
          [
            "Capstone build & review",
            [
              "Topics: Project planning; Documentation and README; Demo and viva",
              "Lab activity: Finish and present the capstone",
              "AI integration: AI log reviewed in the viva",
              "Assignment: Capstone release"
            ]
          ]
        ]
      },
      {
        "slug": "ai-202-dsa-with-python",
        "title": "AI-202 · DSA with Python",
        "duration": "12 weeks · 48 hrs",
        "price": 4999,
        "original": 8499,
        "featured": false,
        "summary": "Think faster, code smarter, crack any interview. Data structures and algorithms are the grammar of efficient software and the backbone of technical interviews.",
        "description_md": "## About DSA with Python\n\nData structures and algorithms are the grammar of efficient software and the backbone of technical interviews. Learners master complexity analysis, arrays, strings, hashing, stacks, queues, linked lists, trees, heaps, graphs, recursion, sorting, searching, greedy methods and dynamic programming, all in Python. Every week combines concept, hand-tracing, implementation and timed problem-solving, building up to 150 graded problems and a real-world route optimiser.\n\n**Why it matters in the AI era:** AI can produce a working solution, but it often picks the slow one, misses edge cases or cannot explain why. Interviews at top companies still test DSA reasoning, often live and without AI. Strong problem-solvers also write better prompts and judge AI code faster.\n\n**Programme stage:** Intermediate (AI Innovators) · **Duration:** 48 hours: 12 modules × 4 hours over 12 weeks · **Format:** Offline lab + contest nights\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / ChatGPT / Gemini (explainer, hint giver), GitHub Copilot from week 6 for implementation practice, visualisers (VisuAlgo, Python Tutor).\n\n- **How students use AI:** A hint ladder: try for 20 minutes, then ask AI for a hint (not the code), then compare with AI’s solution after solving.\n\n- **How AI improves learning:** Learners get personalised hints at the right moment and see several approaches with trade-offs.\n\n- **How they build with AI:** AI assists with test generation, benchmarking scripts and visualising algorithm steps.\n\n- **What they must understand independently:** Complexity analysis, hand-tracing and solving under time pressure, all done in AI-off contests and mock interviews.\n\n- **Preventing blind dependence:** The hint ladder, explain-your-approach-before-coding rule, seeded bugs in AI Dijkstra and DP code, and AI-free contest nights.\n\n## Portfolio mini-projects & capstone: Kashmir Tourism Route Optimiser\n\n- **Mini-project — Admission Record Deduplicator:** Schools receive duplicate and misspelt applications *(Tech: Hashing, string matching; Skills: Hashing, strings; Output: Tool + complexity report)*\n\n- **Mini-project — Hospital Triage Simulator:** Emergency rooms must serve the most urgent first *(Tech: Heaps, priority queues; Skills: Heaps, simulation; Output: Simulation with charts)*\n\n- **Mini-project — Sudoku & Maze Solver:** Backtracking is easier to grasp visually *(Tech: Recursion, backtracking, a simple GUI or terminal display; Skills: Recursion, backtracking; Output: Interactive solver)*\n\n\n### Capstone: Kashmir Tourism Route Optimiser\n\n- **Problem:** Tourists and drivers waste time and fuel on poor routes between Srinagar, Gulmarg, Pahalgam, Sonamarg and other spots.\n\n- **Technologies:** Graphs, Dijkstra, greedy and DP, Python, simple map visualisation.\n\n- **Features:** Shortest and cheapest routes, multi-stop day plans within a time budget, road-closure handling, complexity analysis.\n\n- **Skills:** Graph algorithms, optimisation, analysis.\n\n- **Final output:** A working route planner, an algorithm report, and a portfolio of 150 graded problems.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: 150 graded problems (15% of the labs component), two AI-off timed contests, a mock interview and the capstone viva.\n\n*Programme weights:* Weekly labs & PRs (15%), weekly AI-off quizzes (10%), 3 mini-projects (30%), capstone project & code review (35%), capstone viva (10%). Open-book & AI-off rules strictly enforced.\n\n## Career and academic benefits\n\n- Placement and internship interview readiness.\n\n- Strong base for competitive programming and Olympiads.\n\n- Supports BTech/BCA DSA papers and GATE basics.",
        "outcomes": [
          "Analyse time and space complexity with Big-O",
          "Implement and use core linear data structures",
          "Apply hashing for fast lookups and counting",
          "Implement trees, heaps and graph representations",
          "Use BFS, DFS and shortest-path algorithms",
          "Solve problems with recursion, greedy methods and dynamic programming",
          "Evaluate AI-suggested solutions for correctness and efficiency",
          "Solves standard interview problems confidently",
          "Chooses the right data structure and proves complexity",
          "Builds a real algorithmic product",
          "Has 150 solved problems as evidence"
        ],
        "prerequisites": [
          "AI-201 (can run in parallel)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Python 3.12",
          "LeetCode / Codeforces / CodeChef",
          "VisuAlgo",
          "Python Tutor",
          "timeit / cProfile",
          "Claude / ChatGPT",
          "GitHub Copilot"
        ],
        "projects": [
          "Admission Record Deduplicator: Tool + complexity report",
          "Hospital Triage Simulator: Simulation with charts",
          "Sudoku & Maze Solver: Interactive solver",
          "Capstone — Kashmir Tourism Route Optimiser: A working route planner, an algorithm report, and a portfolio of 150 graded problems."
        ],
        "audience": [
          "Class 11–12 students",
          "Undergraduates preparing for placements and contests"
        ],
        "schedule": "Offline lab + contest nights · 2 sessions × 2h/week",
        "modules": [
          [
            "Complexity & problem-solving method",
            [
              "Topics: Big-O, best/worst case; Problem-solving framework; Reading constraints",
              "Lab activity: Time three solutions to one problem",
              "AI integration: AI estimates complexity; learner proves or disproves it",
              "Assignment: 10 warm-up problems"
            ]
          ],
          [
            "Arrays & two pointers",
            [
              "Topics: Prefix sums; Two pointers, sliding window; In-place operations",
              "Lab activity: Max rainfall streak, pair sums",
              "AI integration: AI hints only after 20 minutes of trying",
              "Assignment: 12 array problems"
            ]
          ],
          [
            "Strings & hashing",
            [
              "Topics: String manipulation; Hash maps and sets; Frequency counting, anagrams",
              "Lab activity: Detect duplicate admission records",
              "AI integration: AI-generated tests for edge cases",
              "Assignment: 12 string/hash problems"
            ]
          ],
          [
            "Stacks & queues",
            [
              "Topics: Stack and queue ADTs; Monotonic stack; Deque applications",
              "Lab activity: Bracket validator, browser history",
              "AI integration: AI explains a failing case; learner fixes it",
              "Assignment: 10 problems"
            ]
          ],
          [
            "Linked lists",
            [
              "Topics: Singly and doubly linked; Fast/slow pointers; Reversal and merging",
              "Lab activity: Implement a playlist manager",
              "AI integration: Compare own implementation with AI’s",
              "Assignment: 8 problems"
            ]
          ],
          [
            "Recursion & backtracking",
            [
              "Topics: Base cases, call stack; Subsets, permutations; N-Queens, mazes",
              "Lab activity: Solve a Sudoku with backtracking",
              "AI integration: AI traces recursion; learner draws the tree",
              "Assignment: 8 problems"
            ]
          ],
          [
            "Sorting & searching",
            [
              "Topics: Merge sort, quick sort; Binary search and variants; Counting sort",
              "Lab activity: Implement and benchmark 4 sorts",
              "AI integration: AI claims a complexity; learner verifies by experiment",
              "Assignment: 10 problems"
            ]
          ],
          [
            "Trees & BST",
            [
              "Topics: Traversals; BST operations; Height, diameter, LCA",
              "Lab activity: Build a family-tree explorer",
              "AI integration: AI pair-codes traversal variants",
              "Assignment: 10 tree problems"
            ]
          ],
          [
            "Heaps & priority queues",
            [
              "Topics: Binary heap; heapq module; Top-k, merging streams",
              "Lab activity: Hospital triage queue simulator",
              "AI integration: AI suggests a design; learner checks complexity",
              "Assignment: 8 problems"
            ]
          ],
          [
            "Graphs",
            [
              "Topics: Representations; BFS, DFS, connected components; Dijkstra, topological sort",
              "Lab activity: Shortest routes between J&K tourist spots",
              "AI integration: AI writes Dijkstra; learner finds the seeded bug",
              "Assignment: 10 graph problems"
            ]
          ],
          [
            "Greedy & dynamic programming",
            [
              "Topics: Greedy choice; Memoisation and tabulation; Knapsack, LIS, edit distance",
              "Lab activity: Plan a budget trip with knapsack",
              "AI integration: AI explains a DP recurrence; learner re-derives it",
              "Assignment: 12 DP problems"
            ]
          ],
          [
            "Contest week & capstone",
            [
              "Topics: Mock interviews; Timed contest; Capstone demo",
              "Lab activity: Mock interview + capstone viva",
              "AI integration: No AI in interview rounds",
              "Assignment: Capstone + contest"
            ]
          ]
        ]
      },
      {
        "slug": "ai-203-full-stack-development-with-ai",
        "title": "AI-203 · Full Stack Development with AI",
        "duration": "12 weeks · 48 hrs",
        "price": 4999,
        "original": 8499,
        "featured": false,
        "summary": "Design, build and ship complete web apps.",
        "description_md": "## About Full Stack Development with AI\n\nLearners build complete web applications end to end: a React front end, a Node.js/Express back end with REST APIs, authentication, MongoDB and PostgreSQL databases, file uploads, progressive web app features and cloud deployment. AI coding assistants are used as pair programmers and agents throughout, under strict review. The capstone is a School Management App deployed for real users.\n\n**Why it matters in the AI era:** Full-stack developers remain among the most hired tech roles in India, and AI tools now let one developer ship what used to need a team, but only if they understand architecture, security and debugging. This course builds that understanding and the speed AI adds.\n\n**Programme stage:** Intermediate (AI Innovators) · **Duration:** 48 hours: 12 modules × 4 hours over 12 weeks · **Format:** Offline lab + hybrid\n\n## Responsible AI-first study model\n\n- **Tools:** GitHub Copilot, Claude / ChatGPT / Gemini, AI coding agents in the editor (agent mode), v0-style UI generators for prototyping only; Lighthouse and OWASP ZAP for verification.\n\n- **How students use AI:** Scaffolding components and routes, explaining errors, writing tests and CI config, and multi-file agent edits on feature branches.\n\n- **How AI improves learning:** Learners move faster from idea to working feature and spend more time on architecture and user needs.\n\n- **How they build with AI:** AI is a junior teammate: it proposes, the learner reviews pull-request style, tests and merges.\n\n- **What they must understand independently:** Component design, REST design, data modelling, auth flow and debugging, tested in AI-off build tasks and the viva.\n\n- **Preventing blind dependence:** Seeded security vulnerabilities in AI code (SQL injection, XSS, secrets in code), explain-the-diff reviews and AI-off weekly quizzes.\n\n## Portfolio mini-projects & capstone: School Management App\n\n- **Mini-project — Kashmir Homestay Booking:** Small homestays manage bookings over phone calls *(Tech: React, Express, MongoDB; Skills: Full CRUD, forms, APIs; Output: Deployed booking app)*\n\n- **Mini-project — Local Marketplace for Artisans:** Craftspeople lack a simple online shop *(Tech: React, Express, PostgreSQL, image uploads; Skills: Relational data, uploads; Output: Live marketplace MVP)*\n\n- **Mini-project — Event Check-in PWA:** Paper registers at school events are slow *(Tech: React PWA, QR codes, offline cache; Skills: PWA, offline-first; Output: Installable app)*\n\n\n### Capstone: School Management App\n\n- **Problem:** Many schools in J&K still track attendance, marks and fees on paper, and parents get little real-time information.\n\n- **Technologies:** React, Node.js/Express, PostgreSQL or MongoDB, JWT auth, PWA, Vercel/Render, GitHub Actions.\n\n- **Features:** Role-based logins (admin, teacher, parent), attendance with offline sync, marks and report cards, fee tracking, notices, parent portal, responsive and accessible.\n\n- **Skills:** Full-stack architecture, security, deployment, user testing.\n\n- **Final output:** A deployed app used by a real school or club for at least 2 weeks, with a case study and viva.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: AI-off build tasks (a component plus an API route in 60 minutes), a security review of your own code, and the deployed capstone reviewed by an industry guest.\n\n*Programme weights:* Weekly labs & PRs (15%), weekly AI-off quizzes (10%), 3 mini-projects (30%), capstone project & code review (35%), capstone viva (10%). Open-book & AI-off rules strictly enforced.\n\n## Career and academic benefits\n\n- Job-ready for junior full-stack and front-end roles.\n\n- Supports BTech/BCA web technology papers.\n\n- Freelance and startup-ready skills.",
        "outcomes": [
          "Build component-based front ends with React and modern JavaScript",
          "Design and build REST APIs with Node.js and Express",
          "Model data in MongoDB and PostgreSQL and connect it to apps",
          "Implement authentication, authorisation and basic security",
          "Make apps responsive, accessible and installable (PWA)",
          "Deploy full-stack apps with environment variables and CI",
          "Direct AI coding agents and review their changes safely",
          "Builds and deploys complete full-stack apps",
          "Designs secure APIs and data models",
          "Directs AI agents and reviews their changes",
          "Has a live app with real users"
        ],
        "prerequisites": [
          "AE-104 + AI-201",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "React",
          "Tailwind CSS",
          "Node.js + Express",
          "MongoDB",
          "PostgreSQL + Prisma",
          "Postman",
          "Vercel / Render",
          "GitHub Actions",
          "GitHub Copilot",
          "Claude / ChatGPT"
        ],
        "projects": [
          "Kashmir Homestay Booking: Deployed booking app",
          "Local Marketplace for Artisans: Live marketplace MVP",
          "Event Check-in PWA: Installable app",
          "Capstone — School Management App: A deployed app used by a real school or club for at least 2 weeks, with a case study and viva."
        ],
        "audience": [
          "Class 11–12 students",
          "Undergraduates",
          "Aspiring developers"
        ],
        "schedule": "Offline lab + hybrid · 2 sessions × 2h/week",
        "modules": [
          [
            "Modern JavaScript",
            [
              "Topics: ES6+, modules; Async/await, fetch; Array methods",
              "Lab activity: Rebuild a weather widget in modern JS",
              "AI integration: AI explains async bugs",
              "Assignment: JS exercises set"
            ]
          ],
          [
            "React fundamentals",
            [
              "Topics: Components, JSX, props; State and events; Lists and keys",
              "Lab activity: Student directory UI",
              "AI integration: AI generates components; learner refactors",
              "Assignment: Component library"
            ]
          ],
          [
            "React in depth",
            [
              "Topics: Hooks (useEffect, custom hooks); Routing; Forms and validation",
              "Lab activity: Multi-page marks portal (mock data)",
              "AI integration: AI pair-codes a custom hook",
              "Assignment: Routed app"
            ]
          ],
          [
            "Styling & UX",
            [
              "Topics: Tailwind CSS; Responsive design; Accessibility checks",
              "Lab activity: Restyle the portal; Lighthouse 90+",
              "AI integration: AI suggests UI; learner audits contrast",
              "Assignment: Accessible UI"
            ]
          ],
          [
            "Node.js & Express",
            [
              "Topics: Servers, routes, middleware; REST design; Error handling",
              "Lab activity: Build an attendance API",
              "AI integration: AI scaffolds routes; learner adds validation",
              "Assignment: Tested API"
            ]
          ],
          [
            "MongoDB",
            [
              "Topics: Documents and collections; Mongoose models; CRUD and queries",
              "Lab activity: Persist attendance and marks",
              "AI integration: AI writes queries; learner checks indexes",
              "Assignment: DB-backed API"
            ]
          ],
          [
            "PostgreSQL from the app",
            [
              "Topics: Relational models; ORM (Prisma); Migrations",
              "Lab activity: Fees module in PostgreSQL",
              "AI integration: AI writes a migration; learner reviews it",
              "Assignment: Fees API"
            ]
          ],
          [
            "Auth & security",
            [
              "Topics: Sessions vs JWT; Roles and permissions; OWASP basics: injection, XSS",
              "Lab activity: Teacher, parent, admin logins",
              "AI integration: Seeded-vulnerability lab in AI code",
              "Assignment: Secure login"
            ]
          ],
          [
            "Connecting front & back",
            [
              "Topics: API integration; State management; File uploads",
              "Lab activity: Full-stack marks entry with uploads",
              "AI integration: AI agent edits across files; learner reviews diff",
              "Assignment: Integrated app"
            ]
          ],
          [
            "PWA & real-time",
            [
              "Topics: Installable apps, offline cache; Notifications; WebSockets basics",
              "Lab activity: Offline attendance with sync",
              "AI integration: AI explains service workers",
              "Assignment: PWA feature"
            ]
          ],
          [
            "Testing & deployment",
            [
              "Topics: API and UI tests; Env variables, secrets; Deploy to Vercel/Render, CI",
              "Lab activity: Deploy with GitHub Actions",
              "AI integration: AI writes CI config; learner verifies",
              "Assignment: Live URL"
            ]
          ],
          [
            "Capstone build & launch",
            [
              "Topics: User testing; Performance; Demo and viva",
              "Lab activity: Launch to a real school or club",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone launch"
            ]
          ]
        ]
      },
      {
        "slug": "ai-204-data-analytics-with-genai",
        "title": "AI-204 · Data Analytics with GenAI",
        "duration": "12 weeks · 48 hrs",
        "price": 4999,
        "original": 8499,
        "featured": false,
        "summary": "Ask better questions of data and get answers that matter. Learners become analysts who can pull, clean and explain data.",
        "description_md": "## About Data Analytics with GenAI\n\nLearners become analysts who can pull, clean and explain data. They design relational databases, write SQL from basic queries to joins, window functions and CTEs, analyse data with pandas, apply core statistics, and build dashboards in Power BI or Tableau. AI is used to draft queries and analyses, which learners verify against the data every time. The capstone is an analytics dashboard for a real local business.\n\n**Why it matters in the AI era:** Every organisation runs on data, and AI now writes SQL from plain English. But AI-written queries can be confidently wrong: wrong joins, double counting, misleading averages. Analysts who understand databases and statistics are the ones who can trust, fix and explain results.\n\n**Programme stage:** Intermediate (AI Innovators) · **Duration:** 48 hours: 12 modules × 4 hours over 12 weeks · **Format:** Offline lab + hybrid\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / ChatGPT / Gemini, AI SQL helpers (text-to-SQL), Copilot in notebooks, Power BI Copilot or Tableau AI where licensed.\n\n- **How students use AI:** Translating questions into SQL drafts, explaining errors and query plans, suggesting cleaning steps and chart types.\n\n- **How AI improves learning:** Learners spend less time on syntax and more on asking the right business questions.\n\n- **How they build with AI:** AI drafts queries, pandas code and dashboard measures; the learner validates every number against known totals.\n\n- **What they must understand independently:** Joins, aggregation, schema design and statistics, tested in AI-off SQL tests and a dataset viva.\n\n- **Preventing blind dependence:** The known-totals rule, seeded wrong-join and double-counting labs, and a rule that every dashboard figure traces back to a query.\n\n## Portfolio mini-projects & capstone: Local Business Analytics Dashboard\n\n- **Mini-project — Tourism Bookings Analysis:** Tour operators guess demand *(Tech: SQL, PostgreSQL; Skills: SQL joins and aggregates; Output: SQL report + charts)*\n\n- **Mini-project — Apple Market Price Tracker:** Growers lack a view of mandi price trends *(Tech: pandas, public mandi data; Skills: pandas, cleaning, visualisation; Output: Analysis notebook)*\n\n- **Mini-project — Exam Results Insights:** Schools see averages but not patterns *(Tech: SQL + pandas + statistics; Skills: Statistics, storytelling; Output: Insight brief for teachers)*\n\n\n### Capstone: Local Business Analytics Dashboard\n\n- **Problem:** Shops, hotels and handicraft sellers make decisions without data.\n\n- **Technologies:** PostgreSQL, SQL, pandas, Power BI or Tableau.\n\n- **Features:** A designed database from the business’s records (with consent), cleaning pipeline, KPIs (sales, margins, repeat customers), interactive dashboard, 3 recommendations.\n\n- **Skills:** Database design, SQL, analysis, BI, communication.\n\n- **Final output:** A dashboard handed over to the business owner, plus a recorded data-story presentation.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: two AI-off SQL tests (basic and advanced), a schema-design practical and a dataset viva where every figure must be traced to its query.\n\n*Programme weights:* Weekly labs & PRs (15%), weekly AI-off quizzes (10%), 3 mini-projects (30%), capstone project & code review (35%), capstone viva (10%). Open-book & AI-off rules strictly enforced.\n\n## Career and academic benefits\n\n- Job-ready for data and business analyst roles.\n\n- Supports BBA/BCom analytics, BCA DBMS papers.\n\n- Foundation for machine learning in AI-205.",
        "outcomes": [
          "Design normalised relational databases with keys and constraints",
          "Write SQL: filtering, aggregation, joins, subqueries, CTEs and window functions",
          "Use PostgreSQL in practice, including indexes and query plans",
          "Clean, transform and analyse data with pandas",
          "Apply descriptive statistics and simple hypothesis thinking",
          "Build clear dashboards and data stories in Power BI or Tableau",
          "Verify AI-generated SQL and analyses against the data",
          "Designs databases and writes advanced SQL",
          "Cleans and analyses data with pandas and statistics",
          "Builds dashboards decision-makers use",
          "Catches AI errors in queries and analyses"
        ],
        "prerequisites": [
          "AI-201",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "PostgreSQL",
          "SQLite",
          "pgAdmin / DBeaver",
          "Python + pandas",
          "Jupyter",
          "matplotlib / seaborn",
          "Power BI / Tableau",
          "Claude / ChatGPT"
        ],
        "projects": [
          "Tourism Bookings Analysis: SQL report + charts",
          "Apple Market Price Tracker: Analysis notebook",
          "Exam Results Insights: Insight brief for teachers",
          "Capstone — Local Business Analytics Dashboard: A dashboard handed over to the business owner, plus a recorded data-story presentation."
        ],
        "audience": [
          "Class 11–12 students",
          "Undergraduates (incl. bba/bcom analytics)",
          "Working learners"
        ],
        "schedule": "Offline lab + hybrid · 2 sessions × 2h/week",
        "modules": [
          [
            "Data & databases",
            [
              "Topics: Data lifecycle; Relational model; Tables, keys, types",
              "Lab activity: Model a school database on paper",
              "AI integration: AI drafts an ER diagram; learner fixes it",
              "Assignment: ER diagram"
            ]
          ],
          [
            "SQL basics",
            [
              "Topics: SELECT, WHERE, ORDER BY; LIMIT, DISTINCT; NULL handling",
              "Lab activity: Query a tourism bookings DB",
              "AI integration: AI writes queries from English; learner checks results",
              "Assignment: 25 queries"
            ]
          ],
          [
            "Aggregation",
            [
              "Topics: GROUP BY, HAVING; COUNT, SUM, AVG; Date functions",
              "Lab activity: Monthly sales by product",
              "AI integration: AI double-counts; learner finds why",
              "Assignment: Sales report"
            ]
          ],
          [
            "Joins",
            [
              "Topics: Inner, left, right, full; Self joins; Join pitfalls",
              "Lab activity: Students × courses × fees",
              "AI integration: Seeded wrong-join lab",
              "Assignment: Join problem set"
            ]
          ],
          [
            "Advanced SQL",
            [
              "Topics: Subqueries, CTEs; Window functions; CASE expressions",
              "Lab activity: Running totals and rankings",
              "AI integration: AI explains a window function; learner re-writes it",
              "Assignment: Advanced query set"
            ]
          ],
          [
            "Database design & PostgreSQL",
            [
              "Topics: Normalisation; Constraints, indexes; EXPLAIN plans",
              "Lab activity: Design and speed up a homestay DB",
              "AI integration: AI suggests indexes; learner measures them",
              "Assignment: Optimised schema"
            ]
          ],
          [
            "pandas essentials",
            [
              "Topics: DataFrames, Series; Selecting, filtering; Reading SQL and CSV",
              "Lab activity: Load apple-market data from CSV and SQL",
              "AI integration: AI writes pandas; learner verifies row counts",
              "Assignment: Notebook"
            ]
          ],
          [
            "Cleaning & transforming",
            [
              "Topics: Missing values, types; Merge, groupby, pivot; Feature creation",
              "Lab activity: Clean a messy district dataset",
              "AI integration: AI cleaning plan, learner approves each step",
              "Assignment: Clean dataset + log"
            ]
          ],
          [
            "Statistics for analysts",
            [
              "Topics: Mean, median, spread; Distributions, outliers; Correlation is not causation",
              "Lab activity: Analyse exam results fairly",
              "AI integration: AI states a conclusion; learner tests it",
              "Assignment: Stats report"
            ]
          ],
          [
            "Visualisation in Python",
            [
              "Topics: matplotlib, seaborn; Choosing charts; Annotating insights",
              "Lab activity: Insight charts for a shop",
              "AI integration: AI suggests charts; learner judges honesty",
              "Assignment: Chart pack"
            ]
          ],
          [
            "BI dashboards",
            [
              "Topics: Power BI / Tableau; Data models, measures; Filters, storytelling",
              "Lab activity: Interactive tourism dashboard",
              "AI integration: AI writes DAX/calculations; learner checks totals",
              "Assignment: Dashboard"
            ]
          ],
          [
            "Capstone & data story",
            [
              "Topics: Business questions; Presenting to clients; Viva",
              "Lab activity: Present findings to the business owner",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone dashboard"
            ]
          ]
        ]
      },
      {
        "slug": "ai-205-machine-learning-with-python",
        "title": "AI-205 · Machine Learning with Python",
        "duration": "12 weeks · 48 hrs",
        "price": 4999,
        "original": 8499,
        "featured": true,
        "summary": "Teach machines to predict, classify and decide. Learners build, evaluate and deploy machine learning models with scikit-learn.",
        "description_md": "## About Machine Learning with Python\n\nLearners build, evaluate and deploy machine learning models with scikit-learn. They cover the full ML workflow: framing problems, preparing features, training regression, classification, tree-based and clustering models, evaluating them honestly, tuning, explaining predictions and checking fairness, then shipping a model as a simple web app. Every model solves a real problem, ending with a crop yield and price predictor for orchard farmers.\n\n**Why it matters in the AI era:** Generative AI gets the headlines, but most AI in business is still predictive ML: forecasting, fraud detection, recommendations, risk scoring. Understanding how models learn, fail and mislead is essential before moving to deep learning and LLMs, and for judging any AI system.\n\n**Programme stage:** Intermediate (AI Innovators) · **Duration:** 48 hours: 12 modules × 4 hours over 12 weeks · **Format:** Offline lab + hybrid\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / ChatGPT / Gemini, Copilot in Jupyter/Colab, Streamlit Community Cloud; scikit-learn and SHAP for verification.\n\n- **How students use AI:** Explaining concepts and errors, drafting pipelines and plotting code, suggesting features and hyperparameters.\n\n- **How AI improves learning:** Faster experiments, so learners spend time on evaluation and thinking about the problem instead of syntax.\n\n- **How they build with AI:** AI scaffolds notebooks and the Streamlit app; the learner owns problem framing, validation and conclusions.\n\n- **What they must understand independently:** Train/test discipline, choosing metrics, spotting leakage and interpreting results, all tested in AI-off quizzes and the viva.\n\n- **Preventing blind dependence:** Seeded leakage and misleading-metric labs, a rule that results must be reproduced from a clean run, and model cards stating limitations.\n\n## Portfolio mini-projects & capstone: Orchard Yield & Price Predictor\n\n- **Mini-project — Electricity Bill Predictor:** Households can’t anticipate winter bill spikes *(Tech: Linear regression, scikit-learn; Skills: Regression, evaluation; Output: Notebook + small app)*\n\n- **Mini-project — Customer Segmentation for a Shop:** Shops treat all customers the same *(Tech: k-means, PCA; Skills: Unsupervised learning; Output: Segment report)*\n\n- **Mini-project — Fairness Audit:** Models can be unfair to groups *(Tech: Classification + fairness metrics; Skills: Responsible ML; Output: Audit report + model card)*\n\n\n### Capstone: Orchard Yield & Price Predictor\n\n- **Problem:** Kashmir’s apple growers face uncertain yields and volatile mandi prices.\n\n- **Technologies:** pandas, scikit-learn, XGBoost, SHAP, Streamlit.\n\n- **Features:** Yield or price prediction from weather, variety and market data; explanations of each prediction; uncertainty shown; model card; simple app in English and Urdu labels.\n\n- **Skills:** Full ML workflow, explainability, deployment.\n\n- **Final output:** A deployed Streamlit app, model card and presentation, reviewed with a farmer or agriculture expert where possible.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: AI-off quizzes on metrics and leakage, a reproducibility check (your notebook must run clean) and a capstone viva with “what if the data changed?” questions.\n\n*Programme weights:* Weekly labs & PRs (15%), weekly AI-off quizzes (10%), 3 mini-projects (30%), capstone project & code review (35%), capstone viva (10%). Open-book & AI-off rules strictly enforced.\n\n## Career and academic benefits\n\n- Job-ready for junior ML and data scientist roles.\n\n- Supports BTech/BCA ML electives.\n\n- Direct entry to AI Architects (AA-301).",
        "outcomes": [
          "Frame real problems as supervised or unsupervised ML tasks",
          "Prepare data: splitting, scaling, encoding and feature engineering",
          "Train and compare regression, classification, tree and ensemble models",
          "Evaluate with the right metrics and cross-validation, and avoid leakage",
          "Tune models and explain predictions",
          "Check models for bias and fairness",
          "Deploy a model as a Streamlit app and verify AI-generated ML code",
          "Builds and evaluates ML models end to end",
          "Avoids leakage and chooses honest metrics",
          "Explains and audits model decisions",
          "Deploys a model as a working app"
        ],
        "prerequisites": [
          "AI-204",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Python + scikit-learn",
          "pandas / NumPy",
          "Jupyter / Colab",
          "XGBoost",
          "SHAP",
          "Streamlit",
          "Claude / ChatGPT",
          "GitHub"
        ],
        "projects": [
          "Electricity Bill Predictor: Notebook + small app",
          "Customer Segmentation for a Shop: Segment report",
          "Fairness Audit: Audit report + model card",
          "Capstone — Orchard Yield & Price Predictor: A deployed Streamlit app, model card and presentation, reviewed with a farmer or agriculture expert where possible."
        ],
        "audience": [
          "Class 12 students",
          "Undergraduates",
          "Analysts moving into ml"
        ],
        "schedule": "Offline lab + hybrid · 2 sessions × 2h/week",
        "modules": [
          [
            "What is machine learning?",
            [
              "Topics: Types of ML; The ML workflow; Framing problems",
              "Lab activity: Frame 5 local problems as ML tasks",
              "AI integration: AI frames a problem; learner critiques it",
              "Assignment: Problem canvas"
            ]
          ],
          [
            "Data preparation",
            [
              "Topics: Train/test split; Scaling, encoding; Pipelines",
              "Lab activity: Prepare a housing-rent dataset",
              "AI integration: AI writes a pipeline; learner finds leakage",
              "Assignment: Clean pipeline"
            ]
          ],
          [
            "Linear regression",
            [
              "Topics: Fitting a line; Loss and gradient descent (intuition); R², MAE, RMSE",
              "Lab activity: Predict electricity bills",
              "AI integration: AI explains coefficients; learner checks them",
              "Assignment: Regression notebook"
            ]
          ],
          [
            "Classification",
            [
              "Topics: Logistic regression; kNN; Decision boundaries",
              "Lab activity: Predict student dropout risk (synthetic data)",
              "AI integration: AI suggests a model; learner justifies the choice",
              "Assignment: Classifier"
            ]
          ],
          [
            "Evaluation honestly",
            [
              "Topics: Confusion matrix; Precision, recall, F1, ROC; Cross-validation",
              "Lab activity: Why 95% accuracy can be useless",
              "AI integration: Seeded misleading-metric lab",
              "Assignment: Evaluation report"
            ]
          ],
          [
            "Trees & ensembles",
            [
              "Topics: Decision trees; Random forest; Gradient boosting (XGBoost)",
              "Lab activity: Loan default prediction",
              "AI integration: AI tunes; learner compares fairly",
              "Assignment: Model comparison"
            ]
          ],
          [
            "Feature engineering",
            [
              "Topics: Creating features; Dates and text basics; Feature importance",
              "Lab activity: Improve the tourism demand model",
              "AI integration: AI proposes features; learner tests each",
              "Assignment: Feature report"
            ]
          ],
          [
            "Unsupervised learning",
            [
              "Topics: k-means, hierarchical; PCA; Customer segments",
              "Lab activity: Segment a shop’s customers",
              "AI integration: AI interprets clusters; learner validates",
              "Assignment: Segmentation"
            ]
          ],
          [
            "Tuning & explainability",
            [
              "Topics: Grid and random search; SHAP basics; Model cards",
              "Lab activity: Explain a credit model’s decisions",
              "AI integration: AI writes SHAP code; learner explains output",
              "Assignment: Model card"
            ]
          ],
          [
            "Fairness & responsible ML",
            [
              "Topics: Bias sources; Fairness metrics; Privacy",
              "Lab activity: Audit a model for bias by district or gender",
              "AI integration: AI suggests mitigations; learner tests them",
              "Assignment: Fairness audit"
            ]
          ],
          [
            "Deploying models",
            [
              "Topics: Saving models (joblib); Streamlit apps; Input validation",
              "Lab activity: Ship the demand model as an app",
              "AI integration: AI scaffolds the app; learner adds checks",
              "Assignment: Live app"
            ]
          ],
          [
            "Capstone & viva",
            [
              "Topics: End-to-end project; Model card and demo; Viva",
              "Lab activity: Present to farmers or an agri officer",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone"
            ]
          ]
        ]
      },
      {
        "slug": "ai-206-generative-ai-app-development",
        "title": "AI-206 · Generative AI App Development",
        "duration": "12 weeks · 48 hrs",
        "price": 4999,
        "original": 8499,
        "featured": false,
        "summary": "Plug the world’s best AI models into your own apps. Learners build real applications powered by large language models.",
        "description_md": "## About Generative AI App Development\n\nLearners build real applications powered by large language models. They learn how LLMs work at a conceptual level, master prompt engineering, call the Claude, OpenAI and Gemini APIs, use structured outputs and function calling (tool use), add simple retrieval over their own documents, build chat interfaces, and handle cost, latency, safety and privacy. The capstone is a Career Guidance Chatbot for J&K students, deployed as a web app.\n\n**Why it matters in the AI era:** Almost every software product is adding AI features, and companies need developers who can integrate LLM APIs reliably, not just chat with AI. Knowing how to get structured, grounded, safe and affordable results from models is now a core developer skill.\n\n**Programme stage:** Intermediate (AI Innovators) · **Duration:** 48 hours: 12 modules × 4 hours over 12 weeks · **Format:** Offline lab + hybrid\n\n## Responsible AI-first study model\n\n- **Tools:** Claude, OpenAI and Gemini APIs (institute keys with spending caps), Claude / ChatGPT for development help, GitHub Copilot, Chroma, Streamlit; simple eval scripts for verification.\n\n- **How students use AI:** AI is both the thing being built and the build assistant: learners call models from code and use AI to scaffold, test and debug.\n\n- **How AI improves learning:** Learners see immediately how prompt and design changes affect output, and learn by experiment.\n\n- **How they build with AI:** Every module ships a working AI feature; AI helps with boilerplate, while the learner designs prompts, tools, retrieval and safety.\n\n- **What they must understand independently:** How LLMs work, prompt design, API error handling, JSON validation and injection risks, tested in AI-off quizzes and the viva.\n\n- **Preventing blind dependence:** Eval sets that every app must pass, seeded malformed-output and prompt-injection labs, cost tracking, and a rule that no app ships without a written list of its known failure cases.\n\n## Portfolio mini-projects & capstone: Career Guidance Chatbot for J&K Students\n\n- **Mini-project — Smart Admission Form Extractor:** School offices retype data from paper and PDF forms *(Tech: LLM API, structured outputs, Pydantic; Skills: Structured outputs, validation; Output: Working extractor + eval sheet)*\n\n- **Mini-project — Handbook Q&A Bot:** Students can’t find answers in long rulebooks *(Tech: Embeddings, Chroma, LLM API; Skills: Simple RAG, grounding; Output: Chat app over documents)*\n\n- **Mini-project — Tool-Using Travel Helper:** Visitors need live weather and transport info *(Tech: Function calling, public APIs; Skills: Tool use, API integration; Output: Assistant demo)*\n\n\n### Capstone: Career Guidance Chatbot for J&K Students\n\n- **Problem:** Students in J&K often lack access to career counsellors, especially in rural areas.\n\n- **Technologies:** LLM APIs (Claude/OpenAI/Gemini), RAG over verified career and scholarship documents, function calling, Streamlit or React, cloud deployment.\n\n- **Features:** Grounded answers with sources, course and college suggestions, scholarship deadlines, multilingual (English, Urdu, Hindi), safe-guarded against harmful or made-up advice, eval set of 50 questions, cost monitoring.\n\n- **Skills:** LLM integration, RAG, tool use, safety, deployment.\n\n- **Final output:** A deployed chatbot with an evaluation report, known-limitations page and live demo.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: AI-off quizzes on LLM concepts and prompt injection, an eval pass rate of at least 80% on the capstone test set, a cost report and the capstone viva.\n\n*Programme weights:* Weekly labs & PRs (15%), weekly AI-off quizzes (10%), 3 mini-projects (30%), capstone project & code review (35%), capstone viva (10%). Open-book & AI-off rules strictly enforced.\n\n## Career and academic benefits\n\n- Hireable GenAI developer skills.\n\n- Direct preparation for LLM Engineering (AA-303).\n\n- Startup and freelance-ready AI features.",
        "outcomes": [
          "Explain how LLMs generate text: tokens, context windows, temperature, limits",
          "Design effective, testable prompts and system prompts",
          "Call LLM APIs securely and handle errors, retries and costs",
          "Get structured outputs (JSON) and use function calling / tool use",
          "Build simple retrieval-augmented generation over local documents",
          "Build and deploy chat and AI-feature web apps",
          "Apply safety: prompt injection awareness, privacy, evaluation of outputs",
          "Builds reliable apps on top of LLM APIs",
          "Gets structured, grounded and tool-using outputs",
          "Evaluates and secures AI features",
          "Deploys a real GenAI product"
        ],
        "prerequisites": [
          "AI-201 + AI-203 (recommended)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Claude API",
          "OpenAI API",
          "Gemini API",
          "Python SDKs",
          "Pydantic",
          "Chroma",
          "Streamlit / React",
          "Hugging Face",
          "GitHub Copilot"
        ],
        "projects": [
          "Smart Admission Form Extractor: Working extractor + eval sheet",
          "Handbook Q&A Bot: Chat app over documents",
          "Tool-Using Travel Helper: Assistant demo",
          "Capstone — Career Guidance Chatbot for J&K Students: A deployed chatbot with an evaluation report, known-limitations page and live demo."
        ],
        "audience": [
          "Class 12 students",
          "Undergraduates",
          "Developers new to genai"
        ],
        "schedule": "Offline lab + hybrid · 2 sessions × 2h/week",
        "modules": [
          [
            "How LLMs work",
            [
              "Topics: Tokens, embeddings (intuition); Context windows, temperature; Strengths and limits",
              "Lab activity: Probe models for hallucination and bias",
              "AI integration: Compare 3 models on the same tasks",
              "Assignment: Model comparison report"
            ]
          ],
          [
            "Prompt engineering",
            [
              "Topics: System and user prompts; Few-shot examples; Prompt templates and versioning",
              "Lab activity: Build a prompt library for study tasks",
              "AI integration: AI critiques prompts; learner A/B tests them",
              "Assignment: Tested prompt set"
            ]
          ],
          [
            "Calling AI APIs",
            [
              "Topics: API keys, env variables; Claude / OpenAI / Gemini SDKs; Errors, retries, rate limits",
              "Lab activity: First API app: smart summariser",
              "AI integration: AI writes client code; learner adds error handling",
              "Assignment: CLI summariser"
            ]
          ],
          [
            "Costs, tokens & latency",
            [
              "Topics: Token counting; Model choice and caching; Streaming responses",
              "Lab activity: Cost dashboard for your app",
              "AI integration: AI estimates cost; learner measures it",
              "Assignment: Cost report"
            ]
          ],
          [
            "Structured outputs",
            [
              "Topics: JSON mode and schemas; Validation with Pydantic; Extraction tasks",
              "Lab activity: Extract data from admission forms",
              "AI integration: Seeded malformed-JSON lab",
              "Assignment: Extractor with validation"
            ]
          ],
          [
            "Function calling / tool use",
            [
              "Topics: Defining tools; Tool loops; Calling your own APIs",
              "Lab activity: Weather-and-bus assistant with tools",
              "AI integration: AI designs tools; learner secures inputs",
              "Assignment: Tool-using bot"
            ]
          ],
          [
            "Embeddings & simple RAG",
            [
              "Topics: Embeddings and similarity; Chunking documents; One vector store (Chroma)",
              "Lab activity: Ask questions of a school handbook",
              "AI integration: AI writes retrieval; learner tests wrong answers",
              "Assignment: Q&A over docs"
            ]
          ],
          [
            "Chat interfaces",
            [
              "Topics: Streamlit / React chat UI; Conversation memory; Streaming UI",
              "Lab activity: Chat front end for the RAG bot",
              "AI integration: AI scaffolds UI; learner adds UX polish",
              "Assignment: Chat app"
            ]
          ],
          [
            "Multimodal basics",
            [
              "Topics: Image understanding; Speech-to-text, text-to-speech; Multilingual (Urdu, Hindi)",
              "Lab activity: Photo-to-recipe or leaf-photo describer",
              "AI integration: AI suggests features; learner tests limits",
              "Assignment: Multimodal demo"
            ]
          ],
          [
            "Safety & evaluation",
            [
              "Topics: Prompt injection, jailbreaks; Privacy, PII handling; Simple evals and test sets",
              "Lab activity: Red-team a classmate’s bot",
              "AI integration: AI generates attack prompts; learner patches",
              "Assignment: Eval sheet"
            ]
          ],
          [
            "Deploying AI apps",
            [
              "Topics: Secrets management; Rate limiting, logging; Deploy to cloud",
              "Lab activity: Deploy the chat app",
              "AI integration: AI writes deploy config; learner verifies",
              "Assignment: Live AI app"
            ]
          ],
          [
            "Capstone & demo day",
            [
              "Topics: User testing; Eval results; Viva",
              "Lab activity: Launch the career chatbot",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone launch"
            ]
          ]
        ]
      }
    ]
  },
  {
    "slug": "ai-architects",
    "name": "AI Architects",
    "badge": "Advanced",
    "level": "advanced",
    "duration": "9 months · 360 hrs",
    "price": 34999,
    "original": 70000,
    "summary": "Six 60-hour industry courses (360 contact hours) mastering Deep Learning, Computer Vision & Multimodal AI, LLM Engineering & RAG, Agentic AI, MLOps/LLMOps and AI Product Engineering.",
    "description": "AI Architects (Stage 4) prepares engineering students (BTech/BE, MCA, MSc), graduates and software developers to design, train, evaluate, deploy and ship production AI systems. Structured across three 12-week terms (360 contact hours + ~1.5h independent project work per contact hour): Term 1 pairs Deep Learning (AA-301) with MLOps & LLMOps (AA-305) so every model you train runs on real deployment pipelines; Term 2 covers Computer Vision (AA-302) and LLM Engineering & RAG (AA-303); Term 3 brings everything together in Agentic AI (AA-304) and AI Product Engineering (AA-306).\n\nEvery course enforces design-doc-first engineering, PR reviews, quantitative evals, security checks, from-scratch AI-off checkpoints and an industry-reviewed architecture viva.",
    "outcomes": [
      "Implement neural networks, transformers, LoRA/QLoRA fine-tuning and vision models in PyTorch",
      "Build cited, evaluated RAG assistants, multi-agent systems and real-time voice/vision pipelines",
      "Run production Docker, CI/CD, GPU serving, telemetry, guardrails and cost-controlled AI apps",
      "Ship 6 deployed production capstones inspected by industry engineers"
    ],
    "requirements": [
      "Strong Python & ML foundations (AI-205 Machine Learning with Python or entry assessment)",
      "Backend & API fluency (AI-203) and comfort with Linux, Docker basics and Git",
      "Laptop with 16 GB RAM recommended + cloud GPU credits (Colab / Kaggle / modal) guidance provided"
    ],
    "courses": [
      {
        "slug": "aa-301-deep-learning-and-neural-networks",
        "title": "AA-301 · Deep Learning & Neural Networks",
        "duration": "12 weeks · 60 hrs",
        "price": 6999,
        "original": 11999,
        "featured": false,
        "summary": "Understand deep learning from the maths up. Learners go beneath the libraries to understand how modern AI actually learns.",
        "description_md": "## About Deep Learning & Neural Networks\n\nLearners go beneath the libraries to understand how modern AI actually learns. They review advanced tabular ML (gradient boosting), then build neural networks from scratch, train them in PyTorch, and work through CNNs, sequence models, attention and transformers, ending with training at scale, regularisation, experiment tracking and efficient fine-tuning. Every architecture is implemented by hand once, then used with industry tools.\n\n**Why it matters in the AI era:** Every LLM, vision model and agent runs on deep learning. Engineers who understand gradients, architectures and training dynamics can debug failing models, choose the right approach and read new research. Those who only call APIs cannot.\n\n**Programme stage:** Advanced (AI Architects) · **Duration:** 60 hours: 12 modules × 5 hours over 12 weeks · **Format:** Evening/weekend lab + GPU cloud\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / ChatGPT / Gemini, GitHub Copilot and coding agents, AI paper-summary tools; MLflow / W&B and unit tests for verification.\n\n- **How students use AI:** Explaining maths and papers, scaffolding training code, debugging shape errors and suggesting experiments.\n\n- **How AI improves learning:** Faster iteration and instant explanations of dense material, so learners spend more time on the hard ideas.\n\n- **How they build with AI:** Agents scaffold training and evaluation code; learners design the architecture, run the experiments and judge the results.\n\n- **What they must understand independently:** Backpropagation, attention and training dynamics, implemented from scratch with AI off and defended in the viva.\n\n- **Preventing blind dependence:** From-scratch labs, seeded training bugs, a reproduce-the-number rule for every claimed metric, and paper claims checked against the original.\n\n## Portfolio mini-projects & capstone: Urdu–English Language Model Fine-Tune\n\n- **Mini-project — Credit-Risk Benchmark:** Choosing between boosting and neural nets for tabular data *(Tech: XGBoost, PyTorch, MLflow; Skills: Tabular ML, evaluation; Output: Benchmark report)*\n\n- **Mini-project — Handicraft Image Classifier:** Buyers can’t tell crafts and origins apart online *(Tech: PyTorch CNN, transfer learning; Skills: CNNs, transfer learning; Output: Model + demo app)*\n\n- **Mini-project — Mini GPT from Scratch:** Transformers feel like magic until built *(Tech: PyTorch, custom tokenizer; Skills: Attention, transformers; Output: Working small language model)*\n\n\n### Capstone: Urdu–English Language Model Fine-Tune\n\n- **Problem:** Few AI models handle Kashmiri, Urdu and Indian English well for local tasks.\n\n- **Technologies:** PyTorch, Hugging Face, LoRA, MLflow.\n\n- **Features:** Dataset curation with licences, a fine-tuned small model for a local task (e.g. complaint classification or summarisation), baseline comparison, evaluation set, model card.\n\n- **Skills:** Deep learning, fine-tuning, evaluation, documentation.\n\n- **Final output:** A published model with model card, tracked experiments and an evaluation report.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific AI-off implementations: backprop and attention from scratch, plus a paper-reproduction report and the architecture viva.\n\n*Programme weights:* Weekly labs & PRs (15%), from-scratch AI-off implementations (10%), 3 mini-projects (25%), deployed capstone system reviewed by an industry engineer (35%), architecture viva (15%).\n\n## Career and academic benefits\n\n- Foundation for ML engineer and research roles.\n\n- Supports BTech/MTech deep learning papers and GATE DA.\n\n- Required base for AA-302 and AA-303.",
        "outcomes": [
          "Apply gradient boosting and know when it beats deep learning",
          "Implement a neural network and backpropagation from scratch",
          "Train, regularise and tune models in PyTorch",
          "Build CNNs and sequence models for real data",
          "Implement attention and a small transformer",
          "Track experiments and train efficiently on GPUs",
          "Read a research paper and reproduce a key result",
          "Builds and trains deep networks with confidence",
          "Implements attention and transformers from scratch",
          "Fine-tunes and evaluates pretrained models",
          "Reads and reproduces research"
        ],
        "prerequisites": [
          "AI-205 or entry test",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "PyTorch",
          "NumPy",
          "Hugging Face",
          "XGBoost / LightGBM",
          "MLflow / W&B",
          "Colab / Kaggle GPUs",
          "PEFT (LoRA)",
          "GitHub Copilot"
        ],
        "projects": [
          "Credit-Risk Benchmark: Benchmark report",
          "Handicraft Image Classifier: Model + demo app",
          "Mini GPT from Scratch: Working small language model",
          "Capstone — Urdu–English Language Model Fine-Tune: A published model with model card, tracked experiments and an evaluation report."
        ],
        "audience": [
          "Engineering students",
          "Graduates",
          "Developers",
          "Ml practitioners"
        ],
        "schedule": "Evening/weekend lab + GPU cloud · Evening / weekend lab · 5h/week",
        "modules": [
          [
            "Advanced tabular ML",
            [
              "Topics: Gradient boosting (XGBoost, LightGBM); Feature pipelines; When not to use deep learning",
              "Lab activity: Beat a baseline on a credit-risk dataset",
              "AI integration: AI suggests features; learner validates",
              "Assignment: Benchmark report"
            ]
          ],
          [
            "Maths for deep learning",
            [
              "Topics: Vectors, matrices, gradients; Chain rule, computational graphs; Loss functions",
              "Lab activity: Derive gradients for a 2-layer net on paper",
              "AI integration: AI checks derivations; learner corrects",
              "Assignment: Derivation sheet"
            ]
          ],
          [
            "Neural nets from scratch",
            [
              "Topics: Forward and backward pass; Gradient descent, learning rates; Initialisation",
              "Lab activity: Build a NumPy network for digit recognition",
              "AI integration: No AI in the from-scratch lab",
              "Assignment: Working NumPy net"
            ]
          ],
          [
            "PyTorch fundamentals",
            [
              "Topics: Tensors, autograd; Modules, datasets, dataloaders; Training loops",
              "Lab activity: Port the network to PyTorch on GPU",
              "AI integration: AI scaffolds the loop; learner explains it",
              "Assignment: PyTorch training script"
            ]
          ],
          [
            "Training well",
            [
              "Topics: Optimisers (Adam, schedules); Regularisation, dropout, batch norm; Diagnosing over/underfitting",
              "Lab activity: Fix three broken training runs",
              "AI integration: Seeded training-bug lab",
              "Assignment: Debug report"
            ]
          ],
          [
            "Convolutional networks",
            [
              "Topics: Convolutions, pooling; ResNet ideas; Transfer learning",
              "Lab activity: Classify Kashmiri handicraft images",
              "AI integration: AI writes augmentation; learner tests its effect",
              "Assignment: CNN classifier"
            ]
          ],
          [
            "Sequence models",
            [
              "Topics: RNN, LSTM, GRU; Embeddings; Time-series forecasting",
              "Lab activity: Forecast tourist arrivals or electricity load",
              "AI integration: AI compares models; learner verifies on holdout",
              "Assignment: Forecast notebook"
            ]
          ],
          [
            "Attention & transformers",
            [
              "Topics: Self-attention, multi-head; Positional encoding; Encoder vs decoder",
              "Lab activity: Implement attention from scratch",
              "AI integration: AI explains shapes; learner fixes dimensions",
              "Assignment: Attention module"
            ]
          ],
          [
            "Build a mini GPT",
            [
              "Topics: Tokenisation; Training a small language model; Sampling strategies",
              "Lab activity: Train a tiny GPT on Kashmiri folk tales (public domain) or Urdu text",
              "AI integration: AI pair-codes; learner owns training choices",
              "Assignment: Mini GPT"
            ]
          ],
          [
            "Experiments at scale",
            [
              "Topics: MLflow / Weights & Biases; Mixed precision, gradient accumulation; Hyperparameter search",
              "Lab activity: Run and compare 20 tracked experiments",
              "AI integration: AI drafts sweep configs",
              "Assignment: Experiment dashboard"
            ]
          ],
          [
            "Efficient fine-tuning",
            [
              "Topics: Pretrained models (Hugging Face); LoRA and quantisation; Evaluation of fine-tunes",
              "Lab activity: Fine-tune a small model for sentiment in Urdu/English",
              "AI integration: AI writes training args; learner validates metrics",
              "Assignment: Fine-tuned model"
            ]
          ],
          [
            "Paper reproduction & capstone",
            [
              "Topics: Reading papers; Reproducing results; Viva",
              "Lab activity: Present the capstone and reproduction",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone"
            ]
          ]
        ]
      },
      {
        "slug": "aa-305-mlops-and-llmops",
        "title": "AA-305 · MLOps & LLMOps",
        "duration": "12 weeks · 60 hrs",
        "price": 6999,
        "original": 11999,
        "featured": false,
        "summary": "Take models from notebook to millions of users. Learners take ML and LLM systems from notebooks to reliable production.",
        "description_md": "## About MLOps & LLMOps\n\nLearners take ML and LLM systems from notebooks to reliable production. They cover containers, CI/CD for ML, cloud deployment, model and data versioning, experiment tracking and model registries, model serving and scaling, monitoring for drift and quality, LLMOps (prompt and model versioning, tracing, evals in CI, cost and latency), infrastructure as code, and incident handling. Every later capstone in the programme ships through the pipeline built here.\n\n**Why it matters in the AI era:** Most AI projects fail between the notebook and production. Companies need engineers who can deploy, monitor, scale and safely update models and LLM apps, and keep cloud bills under control. MLOps and LLMOps skills are among the most hired in AI teams.\n\n**Programme stage:** Advanced (AI Architects) · **Duration:** 60 hours: 12 modules × 5 hours over 12 weeks · **Format:** Evening/weekend lab + cloud\n\n## Responsible AI-first study model\n\n- **Tools:** Coding agents (for Dockerfiles, CI, Terraform), Claude / ChatGPT / Gemini, AI log analysis; tests, load tests, Terraform plan and policy checks for verification.\n\n- **How students use AI:** Generating infrastructure code, explaining errors and logs, and drafting runbooks and eval sets.\n\n- **How AI improves learning:** Infrastructure work becomes faster, so learners spend time on design, reliability and cost.\n\n- **How they build with AI:** AI writes first drafts of configs; learners review plans, enforce least privilege and test failure modes.\n\n- **What they must understand independently:** Deployment architecture, CI/CD design, monitoring strategy and incident response, tested AI-off and in a live incident drill.\n\n- **Preventing blind dependence:** Terraform plans reviewed before apply, IAM least-privilege checks, seeded drift and misconfiguration labs, and spending caps on every account.\n\n## Portfolio mini-projects & capstone: AI Production Platform for the Programme\n\n- **Mini-project — Eval-Gated Model Pipeline:** Bad models reach production unnoticed *(Tech: GitHub Actions, MLflow, pytest; Skills: CI/CD for ML; Output: Working pipeline)*\n\n- **Mini-project — Drift Monitoring Dashboard:** Models silently decay as the world changes *(Tech: Evidently-style drift checks, Prometheus, Grafana; Skills: Monitoring; Output: Live dashboard)*\n\n- **Mini-project — LLM App Observability:** Teams can’t see why LLM apps fail or cost so much *(Tech: Langfuse/LangSmith, eval sets; Skills: LLMOps; Output: Traced app + cost report)*\n\n\n### Capstone: AI Production Platform for the Programme\n\n- **Problem:** Capstones from other courses need a reliable, affordable way to run in production.\n\n- **Technologies:** Docker, GitHub Actions, MLflow, cloud, Terraform, monitoring and LLM tracing.\n\n- **Features:** Deploy at least two models/LLM apps (e.g. the leaf model and tourism assistant) with CI/CD, eval gates, monitoring, alerts, cost dashboards, rollback and a runbook.\n\n- **Skills:** MLOps, LLMOps, cloud, reliability.\n\n- **Final output:** A live platform with infrastructure as code, dashboards, a runbook and an incident postmortem.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: an AI-off deployment design exercise, a live incident drill, a cost review and the viva.\n\n*Programme weights:* Weekly labs & PRs (15%), from-scratch AI-off implementations (10%), 3 mini-projects (25%), deployed capstone system reviewed by an industry engineer (35%), architecture viva (15%).\n\n## Career and academic benefits\n\n- MLOps / LLMOps / AI platform engineer roles.\n\n- Cloud certification preparation (AWS/GCP/Azure ML tracks).\n\n- Makes every other capstone production-grade.",
        "outcomes": [
          "Containerise ML and LLM services with Docker",
          "Build CI/CD pipelines that test models and prompts",
          "Version data, models and prompts and use a model registry",
          "Serve models with scaling, batching and GPUs",
          "Monitor drift, quality, latency and cost",
          "Trace and evaluate LLM apps in production (LLMOps)",
          "Deploy on cloud with infrastructure as code and handle incidents",
          "Deploys and scales ML and LLM services",
          "Builds CI/CD with model and prompt evals",
          "Monitors drift, quality and cost",
          "Runs reliable, reproducible AI platforms"
        ],
        "prerequisites": [
          "AI-203 + AA-301 (parallel)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Docker",
          "GitHub Actions",
          "MLflow",
          "DVC",
          "FastAPI / BentoML",
          "vLLM",
          "Prometheus / Grafana",
          "Langfuse / LangSmith",
          "Terraform",
          "AWS / GCP / Azure"
        ],
        "projects": [
          "Eval-Gated Model Pipeline: Working pipeline",
          "Drift Monitoring Dashboard: Live dashboard",
          "LLM App Observability: Traced app + cost report",
          "Capstone — AI Production Platform for the Programme: A live platform with infrastructure as code, dashboards, a runbook and an incident postmortem."
        ],
        "audience": [
          "Engineering students",
          "Graduates",
          "Developers",
          "Devops engineers"
        ],
        "schedule": "Evening/weekend lab + cloud · Evening / weekend lab · 5h/week",
        "modules": [
          [
            "From notebook to service",
            [
              "Topics: Project structure; Packaging models; FastAPI services",
              "Lab activity: Turn a notebook into a tested API",
              "AI integration: AI refactors; learner reviews structure",
              "Assignment: Model API"
            ]
          ],
          [
            "Containers",
            [
              "Topics: Docker images, layers; Compose for multi-service apps; Image security",
              "Lab activity: Containerise the API with a database",
              "AI integration: AI writes Dockerfile; learner slims and secures it",
              "Assignment: Container stack"
            ]
          ],
          [
            "CI/CD for ML",
            [
              "Topics: GitHub Actions; Tests for data, code and models; Quality gates",
              "Lab activity: Pipeline that blocks a worse model",
              "AI integration: AI writes workflow; learner adds gates",
              "Assignment: CI pipeline"
            ]
          ],
          [
            "Versioning & registries",
            [
              "Topics: DVC for data; MLflow tracking and registry; Reproducibility",
              "Lab activity: Reproduce a model from any commit",
              "AI integration: AI explains DVC; learner verifies reproduction",
              "Assignment: Registry setup"
            ]
          ],
          [
            "Cloud deployment",
            [
              "Topics: AWS / GCP / Azure basics; Managed services vs containers; Budgets and IAM",
              "Lab activity: Deploy to cloud with spending alerts",
              "AI integration: AI drafts IAM policy; learner applies least privilege",
              "Assignment: Cloud deployment"
            ]
          ],
          [
            "Serving at scale",
            [
              "Topics: Batching, autoscaling; GPU serving, vLLM/BentoML; Load testing",
              "Lab activity: Load-test and scale a model API",
              "AI integration: AI writes load tests; learner interprets",
              "Assignment: Scaling report"
            ]
          ],
          [
            "Monitoring ML",
            [
              "Topics: Data and concept drift; Model quality in production; Alerting (Prometheus, Grafana)",
              "Lab activity: Detect drift in a live demand model",
              "AI integration: Seeded drift lab",
              "Assignment: Monitoring dashboard"
            ]
          ],
          [
            "LLMOps I: tracing & versions",
            [
              "Topics: Prompt and model versioning; Tracing (Langfuse / LangSmith); Cost and latency tracking",
              "Lab activity: Trace a RAG app end to end",
              "AI integration: AI suggests trace spans; learner validates",
              "Assignment: Traced LLM app"
            ]
          ],
          [
            "LLMOps II: evals in CI",
            [
              "Topics: Regression evals for prompts; Canary and A/B releases; Guardrails in production",
              "Lab activity: Block a prompt change that lowers quality",
              "AI integration: AI drafts eval set; learner curates",
              "Assignment: Eval-gated pipeline"
            ]
          ],
          [
            "Infrastructure as code",
            [
              "Topics: Terraform basics; Environments (dev, staging, prod); Secrets management",
              "Lab activity: Recreate the stack from code",
              "AI integration: AI writes Terraform; learner reviews plan",
              "Assignment: IaC repo"
            ]
          ],
          [
            "Reliability & incidents",
            [
              "Topics: SLOs, rollbacks; Incident response; Postmortems",
              "Lab activity: Run a simulated outage and write a postmortem",
              "AI integration: AI assists triage; learner leads",
              "Assignment: Postmortem"
            ]
          ],
          [
            "Capstone & viva",
            [
              "Topics: Production review; Runbook; Viva",
              "Lab activity: Present the platform and runbook",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone"
            ]
          ]
        ]
      },
      {
        "slug": "aa-302-computer-vision-and-multimodal-ai",
        "title": "AA-302 · Computer Vision & Multimodal AI",
        "duration": "12 weeks · 60 hrs",
        "price": 6999,
        "original": 11999,
        "featured": false,
        "summary": "Give machines the power to see, read and listen. Learners build systems that understand images, video, documents and speech.",
        "description_md": "## About Computer Vision & Multimodal AI\n\nLearners build systems that understand images, video, documents and speech. They cover classification, object detection, segmentation, OCR and document AI, video analytics, speech recognition, and vision-language models, then optimise and deploy models to phones and edge devices. The capstone is an apple disease detection app that works in orchards with weak internet.\n\n**Why it matters in the AI era:** Cameras and microphones are the most common sensors on earth. From crop disease detection and medical imaging to retail, traffic and document processing, vision and multimodal AI power many of the most practical AI products, especially where text-only AI falls short.\n\n**Programme stage:** Advanced (AI Architects) · **Duration:** 60 hours: 12 modules × 5 hours over 12 weeks · **Format:** Evening/weekend lab + GPU cloud\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / ChatGPT / Gemini (incl. vision), coding agents, auto-labelling tools, SAM; mAP/WER evaluators for verification.\n\n- **How students use AI:** Labelling help, code scaffolding, prompting vision-language models and explaining metrics.\n\n- **How AI improves learning:** Faster dataset creation and experimentation, so learners can work with realistic data volumes.\n\n- **How they build with AI:** AI accelerates labelling and boilerplate; learners own data quality, model choice, evaluation and deployment.\n\n- **What they must understand independently:** Detection and segmentation concepts, metrics (mAP, IoU, WER), and failure analysis, tested AI-off and in the viva.\n\n- **Preventing blind dependence:** Audits of AI labels, seeded distribution-shift labs and a field-test requirement before any accuracy claim.\n\n## Portfolio mini-projects & capstone: Apple Disease Detection App\n\n- **Mini-project — Fruit Sorting Detector:** Packing houses grade apples by hand *(Tech: YOLO, OpenCV; Skills: Object detection; Output: Detector + demo video)*\n\n- **Mini-project — Handwritten Records Digitiser:** Schools and offices hold paper records *(Tech: OCR, layout parsing, LLM post-processing; Skills: Document AI; Output: Pipeline + error report)*\n\n- **Mini-project — Voice Notes Transcriber:** Farmers and elders prefer voice over typing *(Tech: Whisper, text-to-speech; Skills: Speech AI; Output: Transcription app)*\n\n\n### Capstone: Apple Disease Detection App\n\n- **Problem:** Kashmir’s orchards lose crops to scab, blotch and other diseases spotted too late, often far from experts and internet.\n\n- **Technologies:** PyTorch, YOLO/segmentation, ONNX/TFLite, Android or PWA, FastAPI, VLM explanations.\n\n- **Features:** On-device diagnosis that works offline, disease severity estimate, advice in Urdu/English with a “consult an expert” rule, field-tested accuracy, system card.\n\n- **Skills:** Computer vision, edge AI, evaluation, deployment.\n\n- **Final output:** A field-tested app with an evaluation report and system card, demonstrated to growers or agriculture officers.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: AI-off metric calculations (IoU, mAP, WER), a field test of the capstone, and the architecture viva.\n\n*Programme weights:* Weekly labs & PRs (15%), from-scratch AI-off implementations (10%), 3 mini-projects (25%), deployed capstone system reviewed by an industry engineer (35%), architecture viva (15%).\n\n## Career and academic benefits\n\n- Computer vision engineer and edge AI roles.\n\n- Strong fit for agritech, healthtech and govtech.\n\n- Supports MTech/BTech CV and AI electives.",
        "outcomes": [
          "Prepare and label image and video datasets responsibly",
          "Train and fine-tune classifiers and detectors (YOLO)",
          "Apply segmentation and promptable models (SAM)",
          "Build OCR and document AI pipelines",
          "Use speech-to-text and vision-language models",
          "Optimise models for edge and mobile (ONNX, TFLite)",
          "Evaluate vision systems for accuracy, bias and robustness",
          "Builds detection, segmentation, OCR and speech systems",
          "Uses vision-language models responsibly",
          "Deploys models on phones and edge devices",
          "Evaluates robustness in real conditions"
        ],
        "prerequisites": [
          "AA-301",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "PyTorch",
          "OpenCV",
          "Ultralytics YOLO",
          "Segment Anything",
          "Whisper",
          "CLIP / VLMs",
          "ONNX / TFLite",
          "FastAPI"
        ],
        "projects": [
          "Fruit Sorting Detector: Detector + demo video",
          "Handwritten Records Digitiser: Pipeline + error report",
          "Voice Notes Transcriber: Transcription app",
          "Capstone — Apple Disease Detection App: A field-tested app with an evaluation report and system card, demonstrated to growers or agriculture officers."
        ],
        "audience": [
          "Engineering students",
          "Graduates",
          "Developers"
        ],
        "schedule": "Evening/weekend lab + GPU cloud · Evening / weekend lab · 5h/week",
        "modules": [
          [
            "Images & datasets",
            [
              "Topics: Image basics, OpenCV; Labelling tools, data quality; Consent and licences",
              "Lab activity: Build and label an apple-leaf dataset",
              "AI integration: AI suggests labels; learner audits a sample",
              "Assignment: Labelled dataset"
            ]
          ],
          [
            "Modern classifiers",
            [
              "Topics: Transfer learning recap; Vision transformers (ViT); Augmentation",
              "Lab activity: Classify leaf diseases",
              "AI integration: AI tunes augmentation; learner checks overfitting",
              "Assignment: Classifier"
            ]
          ],
          [
            "Object detection",
            [
              "Topics: Detection concepts, mAP; YOLO training; Small-object tricks",
              "Lab activity: Detect fruits and defects on sorting lines",
              "AI integration: AI writes the config; learner validates mAP",
              "Assignment: Detector"
            ]
          ],
          [
            "Segmentation",
            [
              "Topics: Semantic vs instance; U-Net basics; Segment Anything (SAM)",
              "Lab activity: Segment diseased areas on leaves",
              "AI integration: AI prompts SAM; learner measures quality",
              "Assignment: Segmentation model"
            ]
          ],
          [
            "OCR & document AI",
            [
              "Topics: OCR engines; Layout parsing; Multilingual OCR (Urdu, Hindi)",
              "Lab activity: Digitise handwritten school records",
              "AI integration: AI extracts fields; learner measures error rate",
              "Assignment: Document pipeline"
            ]
          ],
          [
            "Video analytics",
            [
              "Topics: Tracking; Counting and events; Privacy-preserving design",
              "Lab activity: Count vehicles on a road video",
              "AI integration: AI suggests tracker; learner tests occlusion",
              "Assignment: Video analytics demo"
            ]
          ],
          [
            "Speech & audio",
            [
              "Topics: Speech-to-text (Whisper); Speaker and noise issues; Text-to-speech",
              "Lab activity: Transcribe Kashmiri/Urdu voice notes",
              "AI integration: AI measures WER; learner checks samples",
              "Assignment: Transcription tool"
            ]
          ],
          [
            "Vision-language models",
            [
              "Topics: CLIP and embeddings; Multimodal LLMs; Visual question answering",
              "Lab activity: Ask questions about crop photos",
              "AI integration: AI prompts VLM; learner tests failure cases",
              "Assignment: VLM demo"
            ]
          ],
          [
            "Evaluation & robustness",
            [
              "Topics: Metrics beyond accuracy; Lighting, angle, device shifts; Bias across skin tones and settings",
              "Lab activity: Stress-test the leaf model in real conditions",
              "AI integration: Seeded distribution-shift lab",
              "Assignment: Robustness report"
            ]
          ],
          [
            "Edge optimisation",
            [
              "Topics: Quantisation, pruning; ONNX, TFLite; Latency and battery",
              "Lab activity: Run the model on an Android phone",
              "AI integration: AI writes export code; learner benchmarks",
              "Assignment: On-device model"
            ]
          ],
          [
            "Serving vision models",
            [
              "Topics: FastAPI serving; Batching, GPUs; Monitoring images in production",
              "Lab activity: Deploy the detector as an API",
              "AI integration: AI writes Dockerfile; learner verifies",
              "Assignment: Live vision API"
            ]
          ],
          [
            "Capstone & viva",
            [
              "Topics: Field testing; System card; Viva",
              "Lab activity: Present field results to growers",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone"
            ]
          ]
        ]
      },
      {
        "slug": "aa-303-llm-engineering-and-rag",
        "title": "AA-303 · LLM Engineering & RAG",
        "duration": "12 weeks · 60 hrs",
        "price": 6999,
        "original": 11999,
        "featured": true,
        "summary": "Engineer language models that know your data. Learners engineer production LLM systems.",
        "description_md": "## About LLM Engineering & RAG\n\nLearners engineer production LLM systems. They cover tokenisation and embeddings in depth, advanced prompting and structured generation, vector databases and hybrid search, end-to-end RAG pipelines with chunking, re-ranking and citations, evaluation of retrieval and answers, fine-tuning with LoRA/QLoRA, serving open models, and cost, latency and safety trade-offs. The capstone is a multilingual Kashmir Tourism AI Assistant grounded in verified data.\n\n**Why it matters in the AI era:** Companies want LLMs that answer correctly from their own documents, not confident guesses. RAG and fine-tuning are now core enterprise skills, and the hard part is evaluation, grounding and reliability, which this course is built around.\n\n**Programme stage:** Advanced (AI Architects) · **Duration:** 60 hours: 12 modules × 5 hours over 12 weeks · **Format:** Evening/weekend lab + cloud\n\n## Responsible AI-first study model\n\n- **Tools:** Claude, OpenAI and Gemini APIs, open models (Llama, Qwen, Mistral families) via Ollama/vLLM, coding agents; Ragas / DeepEval-style evaluators and custom eval harnesses for verification.\n\n- **How students use AI:** Building with LLMs as components, using AI to draft test sets and code, and AI judges inside evaluation (checked by humans).\n\n- **How AI improves learning:** Rapid experimentation with prompts, retrievers and models, with measured results.\n\n- **How they build with AI:** Every week adds a measured improvement to a real LLM system; learners own the architecture and the evaluation design.\n\n- **What they must understand independently:** Retrieval and generation concepts, evaluation design and failure analysis, tested AI-off and in the viva.\n\n- **Preventing blind dependence:** Human-verified golden sets, judge-agreement checks, seeded document-injection and retrieval-poisoning labs, and no claim without a metric.\n\n## Portfolio mini-projects & capstone: Kashmir Tourism AI Assistant\n\n- **Mini-project — Brochure Data Extractor:** Tourism data is locked in PDFs and brochures *(Tech: Structured outputs, Pydantic, LLM APIs; Skills: Structured generation; Output: Extractor + accuracy report)*\n\n- **Mini-project — Policy Q&A with Citations:** Students and staff can’t find answers in long policies *(Tech: Hybrid RAG, re-ranking; Skills: RAG engineering; Output: Cited Q&A app)*\n\n- **Mini-project — RAG Red-Team Report:** RAG systems can be manipulated through documents *(Tech: Injection tests, guardrails; Skills: LLM security; Output: Security report)*\n\n\n### Capstone: Kashmir Tourism AI Assistant\n\n- **Problem:** Visitors get outdated or wrong information about routes, permits, weather, prices and safety; local businesses miss out.\n\n- **Technologies:** Advanced RAG over verified sources, multilingual embeddings, function calling for live data, open or API models, eval harness, FastAPI + chat UI.\n\n- **Features:** Cited answers in English, Urdu and Hindi; itinerary help; live weather and road status; refusal when unsure; 200-question eval with faithfulness score; cost per conversation tracked.\n\n- **Skills:** LLM engineering, RAG, evaluation, safety.\n\n- **Final output:** A deployed assistant with an evaluation report, system card and live demo, tested with real visitors or tour operators.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: AI-off quizzes on retrieval metrics and failure modes, a capstone evaluation (faithfulness and retrieval targets), a security review and the viva.\n\n*Programme weights:* Weekly labs & PRs (15%), from-scratch AI-off implementations (10%), 3 mini-projects (25%), deployed capstone system reviewed by an industry engineer (35%), architecture viva (15%).\n\n## Career and academic benefits\n\n- LLM / GenAI engineer roles.\n\n- High demand in enterprise and startups.\n\n- Direct preparation for Agentic AI (AA-304).",
        "outcomes": [
          "Explain tokenisation, embeddings and model internals that affect behaviour",
          "Design prompts and structured outputs for reliable systems",
          "Build vector search with hybrid retrieval and re-ranking",
          "Engineer end-to-end RAG pipelines with citations",
          "Evaluate retrieval and generation with metrics and test sets",
          "Fine-tune open models with LoRA/QLoRA and compare with RAG",
          "Serve, monitor and secure LLM systems with cost control",
          "Engineers reliable, cited RAG systems",
          "Evaluates LLM systems with real metrics",
          "Fine-tunes and serves open models",
          "Secures LLM apps against injection and leakage"
        ],
        "prerequisites": [
          "AA-301 + AI-206",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Claude / OpenAI / Gemini APIs",
          "Open models (Ollama, vLLM)",
          "sentence-transformers",
          "pgvector / Chroma / Qdrant",
          "LlamaIndex / LangChain",
          "PEFT (LoRA/QLoRA)",
          "Ragas / DeepEval",
          "FastAPI"
        ],
        "projects": [
          "Brochure Data Extractor: Extractor + accuracy report",
          "Policy Q&A with Citations: Cited Q&A app",
          "RAG Red-Team Report: Security report",
          "Capstone — Kashmir Tourism AI Assistant: A deployed assistant with an evaluation report, system card and live demo, tested with real visitors or tour operators."
        ],
        "audience": [
          "Engineering students",
          "Graduates",
          "Developers"
        ],
        "schedule": "Evening/weekend lab + cloud · Evening / weekend lab · 5h/week",
        "modules": [
          [
            "LLM internals for engineers",
            [
              "Topics: Tokenisation, context windows; Decoding and sampling; Model families, open vs closed",
              "Lab activity: Compare tokenisers on Urdu/English text",
              "AI integration: AI explains model cards; learner checks claims",
              "Assignment: Model comparison"
            ]
          ],
          [
            "Prompting for systems",
            [
              "Topics: System prompts, few-shot; Chain-of-thought and its costs; Prompt versioning and testing",
              "Lab activity: Build a tested prompt suite",
              "AI integration: AI generates test cases; learner curates",
              "Assignment: Prompt test suite"
            ]
          ],
          [
            "Structured generation",
            [
              "Topics: JSON schemas, constrained decoding; Function calling at scale; Error recovery",
              "Lab activity: Extract data from tourism brochures",
              "AI integration: Seeded malformed-output lab",
              "Assignment: Extractor"
            ]
          ],
          [
            "Embeddings in depth",
            [
              "Topics: Embedding models; Similarity metrics; Multilingual embeddings",
              "Lab activity: Benchmark embeddings for Urdu/English queries",
              "AI integration: AI picks models; learner measures recall",
              "Assignment: Embedding benchmark"
            ]
          ],
          [
            "Vector databases",
            [
              "Topics: pgvector, Chroma, Qdrant; Indexes (HNSW); Metadata filtering",
              "Lab activity: Index 10,000 travel documents",
              "AI integration: AI writes ingestion; learner tests filters",
              "Assignment: Vector store"
            ]
          ],
          [
            "RAG pipelines",
            [
              "Topics: Chunking strategies; Hybrid search (BM25 + vectors); Re-ranking and citations",
              "Lab activity: Build a cited Q&A system",
              "AI integration: AI scaffolds pipeline; learner tunes chunking",
              "Assignment: RAG v1"
            ]
          ],
          [
            "Advanced RAG",
            [
              "Topics: Query rewriting, multi-hop; Graph and structured retrieval; Handling “I don’t know”",
              "Lab activity: Answer multi-step travel questions",
              "AI integration: AI proposes techniques; learner A/B tests",
              "Assignment: RAG v2"
            ]
          ],
          [
            "Evaluating LLM systems",
            [
              "Topics: Retrieval metrics (recall@k, MRR); Answer faithfulness, LLM-as-judge; Golden test sets",
              "Lab activity: Build a 200-question eval set",
              "AI integration: AI drafts questions; learner verifies answers",
              "Assignment: Eval harness"
            ]
          ],
          [
            "Fine-tuning vs RAG",
            [
              "Topics: When to fine-tune; LoRA/QLoRA, data prep; Distillation basics",
              "Lab activity: Fine-tune a small model for tone and format",
              "AI integration: AI writes training config; learner compares",
              "Assignment: Fine-tune report"
            ]
          ],
          [
            "Serving open models",
            [
              "Topics: vLLM, Ollama; Quantisation; Latency, throughput, cost",
              "Lab activity: Serve an open model and measure cost per answer",
              "AI integration: AI writes server config; learner benchmarks",
              "Assignment: Serving benchmark"
            ]
          ],
          [
            "Safety & reliability",
            [
              "Topics: Prompt injection via documents; Data leakage, PII; Guardrails and fallbacks",
              "Lab activity: Attack and defend a RAG system",
              "AI integration: AI red-teams; learner patches",
              "Assignment: Security report"
            ]
          ],
          [
            "Capstone & viva",
            [
              "Topics: Production readiness; System card; Viva",
              "Lab activity: Launch the tourism assistant",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone"
            ]
          ]
        ]
      },
      {
        "slug": "aa-304-agentic-ai-engineering",
        "title": "AA-304 · Agentic AI Engineering",
        "duration": "12 weeks · 60 hrs",
        "price": 6999,
        "original": 11999,
        "featured": true,
        "summary": "Build AI that plans, uses tools and gets work done. Learners build AI agents that plan, call tools, use memory and work together, and make them safe enough to trust.",
        "description_md": "## About Agentic AI Engineering\n\nLearners build AI agents that plan, call tools, use memory and work together, and make them safe enough to trust. They cover agent design patterns, tool use and the Model Context Protocol (MCP), orchestration with graph-based frameworks, multi-agent systems, memory, human-in-the-loop approval, browser and computer-use agents, workflow automation, and agent evaluation and security. The capstone is a Smart Agriculture Assistant agent for orchard farmers.\n\n**Why it matters in the AI era:** Agentic AI is the fastest-growing area of AI engineering: businesses want systems that complete tasks, not just answer questions. Reliable agents need careful design, permissions, evaluation and security, and these skills are in short supply.\n\n**Programme stage:** Advanced (AI Architects) · **Duration:** 60 hours: 12 modules × 5 hours over 12 weeks · **Format:** Evening/weekend lab + cloud\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / OpenAI / Gemini models, Claude Agent SDK, OpenAI Agents SDK, LangGraph, CrewAI, MCP, n8n, coding agents; trajectory evals and audit logs for verification.\n\n- **How students use AI:** Agents are the product; coding agents help build them; AI red-teamers test them.\n\n- **How AI improves learning:** Learners see agent behaviour immediately and learn from traces and failures.\n\n- **How they build with AI:** Each week adds a capability to a real agent; learners own tool design, permissions, evaluation and safety.\n\n- **What they must understand independently:** The agent loop, tool safety, permission design and failure analysis, built from scratch and defended in the viva.\n\n- **Preventing blind dependence:** A from-scratch agent loop, mandatory approval gates for risky actions, seeded injection and unsafe-tool labs, and task-success evals before any launch.\n\n## Portfolio mini-projects & capstone: Smart Agriculture Assistant Agent\n\n- **Mini-project — MCP Tool Server for Local Data:** Agents need safe access to local services *(Tech: MCP, FastAPI, public APIs; Skills: Tool design, MCP; Output: Reusable MCP server)*\n\n- **Mini-project — Market Research Agent Team:** Small businesses can’t afford market research *(Tech: Multi-agent framework, web search tools; Skills: Multi-agent orchestration; Output: Agent-written report + cost log)*\n\n- **Mini-project — Fee Reminder Automation:** Schools chase fees manually *(Tech: n8n, LLM, messaging API; Skills: Automation, human-in-the-loop; Output: Live workflow)*\n\n\n### Capstone: Smart Agriculture Assistant Agent\n\n- **Problem:** Orchard farmers juggle weather, pest alerts, spray schedules, mandi prices and scheme deadlines with little support.\n\n- **Technologies:** Agent framework, MCP tools (weather, prices, advisories), memory, RAG over agriculture guidance, approval gates, WhatsApp/SMS or web interface.\n\n- **Features:** Daily advice per orchard, spray-window alerts, price watch, scheme reminders, Urdu/English, human approval before any message or purchase, task-success evals, audit log.\n\n- **Skills:** Agentic AI, tool safety, evaluation, deployment.\n\n- **Final output:** A deployed agent piloted with farmers or a farmer producer organisation, with eval and security reports.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: an AI-off from-scratch agent loop, a task-success evaluation (target set per capstone), a security red-team review and the viva.\n\n*Programme weights:* Weekly labs & PRs (15%), from-scratch AI-off implementations (10%), 3 mini-projects (25%), deployed capstone system reviewed by an industry engineer (35%), architecture viva (15%).\n\n## Career and academic benefits\n\n- Agentic AI / AI engineer roles in 2026’s fastest-growing area.\n\n- Automation consulting and startup opportunities.\n\n- Direct preparation for AI Product Engineering (AA-306).",
        "outcomes": [
          "Explain agent patterns: ReAct, planning, reflection, routing",
          "Design safe tools and expose them through MCP",
          "Orchestrate agents as graphs with state and checkpoints",
          "Build multi-agent systems with clear roles and handoffs",
          "Add memory, human-in-the-loop approval and recovery",
          "Automate business workflows with agents and n8n",
          "Evaluate and secure agents: task success, cost, injection, permissions",
          "Builds reliable, tool-using agents and multi-agent systems",
          "Designs safe tools and MCP servers",
          "Adds memory, oversight and recovery",
          "Evaluates and secures agents for production"
        ],
        "prerequisites": [
          "AA-303",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Claude Agent SDK",
          "OpenAI Agents SDK",
          "LangGraph",
          "CrewAI",
          "MCP",
          "n8n",
          "Playwright",
          "FastAPI"
        ],
        "projects": [
          "MCP Tool Server for Local Data: Reusable MCP server",
          "Market Research Agent Team: Agent-written report + cost log",
          "Fee Reminder Automation: Live workflow",
          "Capstone — Smart Agriculture Assistant Agent: A deployed agent piloted with farmers or a farmer producer organisation, with eval and security reports."
        ],
        "audience": [
          "Engineering students",
          "Graduates",
          "Developers"
        ],
        "schedule": "Evening/weekend lab + cloud · Evening / weekend lab · 5h/week",
        "modules": [
          [
            "From LLM to agent",
            [
              "Topics: The agent loop; ReAct, planning, reflection; When not to use agents",
              "Lab activity: Build a minimal agent loop from scratch",
              "AI integration: No framework, no AI in the core loop",
              "Assignment: From-scratch agent"
            ]
          ],
          [
            "Tool design",
            [
              "Topics: Function schemas; Idempotent, safe tools; Errors and retries",
              "Lab activity: Tools for weather, mandi prices and SMS",
              "AI integration: AI drafts tools; learner hardens inputs",
              "Assignment: Tool library"
            ]
          ],
          [
            "Model Context Protocol (MCP)",
            [
              "Topics: MCP servers and clients; Tools, resources, prompts; Permissions",
              "Lab activity: Expose the tools as an MCP server",
              "AI integration: AI scaffolds server; learner reviews permissions",
              "Assignment: MCP server"
            ]
          ],
          [
            "Agent SDKs & frameworks",
            [
              "Topics: Claude Agent SDK, OpenAI Agents SDK; LangGraph state graphs; Choosing a framework",
              "Lab activity: Rebuild the agent in two frameworks",
              "AI integration: AI compares; learner justifies the choice",
              "Assignment: Framework comparison"
            ]
          ],
          [
            "Orchestration & state",
            [
              "Topics: Graphs, branches, loops; Checkpoints, resumability; Streaming progress",
              "Lab activity: Multi-step itinerary planner with checkpoints",
              "AI integration: AI writes graph; learner tests failure paths",
              "Assignment: Stateful agent"
            ]
          ],
          [
            "Memory & context engineering",
            [
              "Topics: Short- vs long-term memory; Context windows and summarisation; Retrieval as memory",
              "Lab activity: Agent that remembers a farmer’s orchard history",
              "AI integration: AI suggests memory design; learner tests privacy",
              "Assignment: Memory module"
            ]
          ],
          [
            "Multi-agent systems",
            [
              "Topics: Roles, supervisor patterns; Handoffs and negotiation; Cost and loop control",
              "Lab activity: Research team of agents for a market report",
              "AI integration: AI designs roles; learner measures cost",
              "Assignment: Multi-agent system"
            ]
          ],
          [
            "Human-in-the-loop",
            [
              "Topics: Approval gates; Escalation and undo; UX for agent oversight",
              "Lab activity: Require approval before sending messages or payments",
              "AI integration: AI writes gates; learner tests bypass attempts",
              "Assignment: Approval workflow"
            ]
          ],
          [
            "Browser & computer-use agents",
            [
              "Topics: Web navigation agents; Reliability limits; Sandboxing",
              "Lab activity: Agent that fills a government scheme form in a sandbox",
              "AI integration: AI runs agent; learner logs failures",
              "Assignment: Browser agent demo"
            ]
          ],
          [
            "Workflow automation",
            [
              "Topics: n8n and event triggers; Agents in business processes; Monitoring automations",
              "Lab activity: Automate a school’s fee-reminder workflow",
              "AI integration: AI builds flow; learner adds safeguards",
              "Assignment: Live automation"
            ]
          ],
          [
            "Agent evaluation & security",
            [
              "Topics: Task-success evals, trajectories; Prompt injection via tools and web; Least privilege, audit logs",
              "Lab activity: Red-team a classmate’s agent",
              "AI integration: Seeded unsafe-tool-call lab",
              "Assignment: Eval + security report"
            ]
          ],
          [
            "Capstone & viva",
            [
              "Topics: Production readiness; System card; Viva",
              "Lab activity: Launch the agriculture agent",
              "AI integration: AI log reviewed in viva",
              "Assignment: Capstone"
            ]
          ]
        ]
      },
      {
        "slug": "aa-306-ai-product-engineering",
        "title": "AA-306 · AI Product Engineering",
        "duration": "12 weeks · 60 hrs",
        "price": 6999,
        "original": 11999,
        "featured": false,
        "summary": "Design, secure and launch AI products people trust. This capstone-style course turns engineers into AI product builders.",
        "description_md": "## About AI Product Engineering\n\nThis capstone-style course turns engineers into AI product builders. Teams discover a real user problem, design the AI experience, choose between prompts, RAG, agents or fine-tuning, build evaluation suites, secure the system against the OWASP Top 10 for LLM applications, red-team it, handle privacy and responsible AI, and launch to real users with metrics. The course ends at Architects Demo Day.\n\n**Why it matters in the AI era:** Building a demo is easy; building an AI product people trust is hard. Companies need engineers who think about users, quality, safety and business value together, and AI product engineering, evaluation and security are where the most serious failures happen today.\n\n**Programme stage:** Advanced (AI Architects) · **Duration:** 60 hours: 12 modules × 5 hours over 12 weeks · **Format:** Evening/weekend studio + team project\n\n## Responsible AI-first study model\n\n- **Tools:** Claude / OpenAI / Gemini, coding agents, Figma AI, Promptfoo / DeepEval, garak, Llama Guard-style guardrails, Langfuse; human review and real-user metrics for verification.\n\n- **How students use AI:** AI across the product lifecycle: research synthesis, prototyping, building, evaluation, attack generation and documentation.\n\n- **How AI improves learning:** Small teams can build and test a real product in 12 weeks, learning what professional AI teams do.\n\n- **How they build with AI:** Teams build a full AI product; AI accelerates every stage, while humans own decisions, quality bars and safety sign-off.\n\n- **What they must understand independently:** Product judgement, eval design, threat modelling and responsible-AI decisions, defended in reviews and the final viva.\n\n- **Preventing blind dependence:** Human-labelled eval sets, judge-agreement checks, mandatory red-team and security sign-off before launch, and real-user metrics over AI self-assessment.\n\n## Portfolio mini-projects & capstone: Production AI Product with Real Users\n\n- **Mini-project — User Problem Discovery Sprint:** Teams build AI nobody needs *(Tech: Interviews, AI synthesis, Figma; Skills: Product discovery; Output: Validated problem brief)*\n\n- **Mini-project — Vulnerable App Capture-the-Flag:** Engineers underestimate AI attacks *(Tech: Seeded vulnerable LLM app, OWASP LLM Top 10; Skills: AI security; Output: CTF findings report)*\n\n- **Mini-project — Eval Suite & Quality Dashboard:** AI quality is usually guessed, not measured *(Tech: Promptfoo/DeepEval, Langfuse; Skills: Evaluation engineering; Output: Working eval suite)*\n\n\n### Capstone: Production AI Product with Real Users\n\n- **Problem:** Local problems (e.g. tourism, agriculture, education, small business) need trustworthy AI products, not demos.\n\n- **Technologies:** Team’s choice of RAG, agents, vision or fine-tuning; AA-305 platform; eval and security tooling.\n\n- **Features:** A product used by real users during the course; eval suite with targets; red-team and security sign-off; privacy and fairness review; system card; usage and quality metrics; pitch.\n\n- **Skills:** Product engineering, evaluation, security, responsible AI, teamwork.\n\n- **Final output:** A launched product, system card, security report and Demo Day pitch to industry engineers and employers.\n\n## Assessment & certification\n\nShared weights apply (see Overview). Course-specific: team milestones, an individual security and evaluation review, real-user metrics and the individual viva. The team grade is adjusted by peer review.\n\n*Programme weights:* Weekly labs & PRs (15%), from-scratch AI-off implementations (10%), 3 mini-projects (25%), deployed capstone system reviewed by an industry engineer (35%), architecture viva (15%).\n\n## Career and academic benefits\n\n- AI engineer, AI product engineer and AI security roles.\n\n- Startup-ready: a product, users and a pitch.\n\n- Completes the AI Architects programme certificate.",
        "outcomes": [
          "Discover and validate real user problems for AI",
          "Design AI user experiences with appropriate trust and control",
          "Choose the right AI approach and justify trade-offs",
          "Build offline and online evaluation suites",
          "Secure AI systems against the OWASP Top 10 for LLM applications",
          "Apply privacy, fairness and responsible AI practices",
          "Launch, measure and iterate an AI product with real users",
          "Builds AI products that solve real user problems",
          "Designs evaluation and security into products",
          "Applies privacy and responsible-AI practices",
          "Launches and improves a product with real users"
        ],
        "prerequisites": [
          "AA-303 + AA-305 (AA-304 recommended)",
          "A laptop or computer with stable internet for live sessions & labs"
        ],
        "tools": [
          "Figma",
          "Claude / OpenAI / Gemini",
          "Promptfoo / DeepEval",
          "garak",
          "Llama Guard / guardrails",
          "Langfuse",
          "PostHog / analytics",
          "GitHub"
        ],
        "projects": [
          "User Problem Discovery Sprint: Validated problem brief",
          "Vulnerable App Capture-the-Flag: CTF findings report",
          "Eval Suite & Quality Dashboard: Working eval suite",
          "Capstone — Production AI Product with Real Users: A launched product, system card, security report and Demo Day pitch to industry engineers and employers."
        ],
        "audience": [
          "Engineering students",
          "Graduates",
          "Developers",
          "Product-minded engineers"
        ],
        "schedule": "Evening/weekend studio + team project · Evening / weekend lab · 5h/week",
        "modules": [
          [
            "AI product thinking",
            [
              "Topics: Problem discovery; Is AI the right tool?; Value and risk",
              "Lab activity: Interview 5 potential users in J&K",
              "AI integration: AI summarises interviews; learner verifies quotes",
              "Assignment: Problem brief"
            ]
          ],
          [
            "Designing AI experiences",
            [
              "Topics: Trust, transparency, control; Handling uncertainty and errors; Prototyping in Figma",
              "Lab activity: Prototype the AI flow and test it with users",
              "AI integration: AI suggests UX copy; learner tests it",
              "Assignment: Prototype"
            ]
          ],
          [
            "Choosing the architecture",
            [
              "Topics: Prompting vs RAG vs agents vs fine-tuning; Build vs buy; Cost modelling",
              "Lab activity: Write an architecture decision record",
              "AI integration: AI drafts options; learner decides",
              "Assignment: Design doc"
            ]
          ],
          [
            "Evaluation-driven development",
            [
              "Topics: Golden datasets; Rubrics and LLM-as-judge; Human evaluation",
              "Lab activity: Build the product’s first eval suite",
              "AI integration: AI drafts cases; learner labels",
              "Assignment: Eval suite v1"
            ]
          ],
          [
            "Online evaluation & metrics",
            [
              "Topics: Product metrics; A/B tests, feedback loops; Monitoring quality",
              "Lab activity: Instrument the app with feedback",
              "AI integration: AI designs dashboards; learner selects metrics",
              "Assignment: Metrics plan"
            ]
          ],
          [
            "AI security I",
            [
              "Topics: OWASP Top 10 for LLM apps; Prompt injection (direct and indirect); Insecure output handling",
              "Lab activity: Attack a deliberately vulnerable AI app",
              "AI integration: Seeded vulnerability lab",
              "Assignment: Findings report"
            ]
          ],
          [
            "AI security II",
            [
              "Topics: Excessive agency, tool abuse; Data and model poisoning; Supply chain and secrets",
              "Lab activity: Harden your own product",
              "AI integration: AI scans code; learner verifies findings",
              "Assignment: Hardening PR"
            ]
          ],
          [
            "Red-teaming",
            [
              "Topics: Red-team planning; Automated attack tools (e.g. garak, Promptfoo); Guardrails (e.g. Llama Guard)",
              "Lab activity: Red-team another team’s product",
              "AI integration: AI generates attacks; learner triages",
              "Assignment: Red-team report"
            ]
          ],
          [
            "Privacy & responsible AI",
            [
              "Topics: DPDP Act 2023 basics, consent; Bias and fairness testing; System cards",
              "Lab activity: Privacy and fairness review of your product",
              "AI integration: AI drafts system card; learner fact-checks",
              "Assignment: System card"
            ]
          ],
          [
            "Launch readiness",
            [
              "Topics: Pricing and cost per user; Support, escalation, incident plans; Go-to-market basics",
              "Lab activity: Pilot with real users",
              "AI integration: AI drafts launch copy; learner edits",
              "Assignment: Launch plan"
            ]
          ],
          [
            "Iterate with users",
            [
              "Topics: Analysing feedback; Fixing failure clusters; Measuring improvement",
              "Lab activity: Ship two improvement releases",
              "AI integration: AI clusters feedback; learner prioritises",
              "Assignment: Release notes + metrics"
            ]
          ],
          [
            "Demo Day & viva",
            [
              "Topics: Pitch and demo; Panel Q&A; Viva",
              "Lab activity: Present at Architects Demo Day",
              "AI integration: AI log reviewed in viva",
              "Assignment: Final product"
            ]
          ]
        ]
      }
    ]
  }
];

const LEGACY_TRACK_SLUGS = [
  "ai-spark",
  "ai-nexus",
  "ai-venture"
];

const LEGACY_COURSE_SLUGS = [
  "spark-computer-science-fundamentals",
  "spark-python-programming",
  "spark-maths-and-logic-for-ai",
  "spark-data-literacy",
  "spark-introduction-to-ai",
  "spark-generative-ai-and-prompting",
  "nexus-data-structures-and-algorithms",
  "nexus-data-analysis",
  "nexus-machine-learning",
  "nexus-deep-learning",
  "nexus-databases-and-apis",
  "nexus-nlp-and-computer-vision",
  "venture-llm-engineering",
  "venture-rag-and-agents",
  "venture-mlops",
  "venture-advanced-deep-learning",
  "venture-full-stack-ai-products",
  "venture-ai-capstone",
  "python-programming",
  "full-stack-development",
  "data-science"
];

/**
 * Clean up or archive legacy draft placeholder tracks and courses before seeding
 * the official curriculum so live enrollments/orders never break.
 * @param {import('knex').Knex} knex
 */
async function retireLegacyDrafts(knex) {
  const legacyTracks = await knex('career_tracks').whereIn('slug', LEGACY_TRACK_SLUGS).select('id');
  for (const tr of legacyTracks) {
    const hasOrders = await knex('orders').where({ item_type: 'career_track', item_id: tr.id }).first('id');
    const hasCerts = await knex('certificates').where({ track_id: tr.id }).first('id');
    await knex('career_track_courses').where({ track_id: tr.id }).del();
    if (hasOrders || hasCerts) {
      await knex('career_tracks').where({ id: tr.id }).update({ status: 'archived', is_featured: false });
    } else {
      await knex('career_tracks').where({ id: tr.id }).del();
    }
  }

  const legacyCourses = await knex('courses').whereIn('slug', LEGACY_COURSE_SLUGS).select('id');
  for (const c of legacyCourses) {
    const hasOrders = await knex('orders').where({ item_type: 'course', item_id: c.id }).first('id');
    const hasEnrollments = await knex('enrollments').where({ course_id: c.id }).first('id');
    const hasCerts = await knex('certificates').where({ course_id: c.id }).first('id');
    await knex('career_track_courses').where({ course_id: c.id }).del();
    await knex('combo_program_courses').where({ course_id: c.id }).del();
    if (hasOrders || hasEnrollments || hasCerts) {
      await knex('courses').where({ id: c.id }).update({ status: 'archived', featured: false });
    } else {
      await knex('courses').where({ id: c.id }).del();
    }
  }
}

/** Cover image extensions for seeded programmes and courses (matches files in apps/web/public/images/). */
const WEBP_COURSES = new Set([
  'ae-101-ai-and-digital-essentials',
  'ae-102-scratch-coding-with-ai',
  'ae-103-python-with-ai-for-beginners',
  'ae-104-web-development-with-ai',
  'ae-105-data-science-for-beginners',
  'ai-203-full-stack-development-with-ai',
  'aa-303-llm-engineering-and-rag',
  'aa-304-agentic-ai-engineering',
]);

async function ensureCoverMedia(knex, { storage_key, url, mime, alt }) {
  let row = await knex('media').where({ storage_key }).first('id');
  if (!row) {
    [row] = await knex('media').insert({ storage_key, url, mime, size: 0, alt }).returning('id');
  }
  return row.id;
}

/** @param {import('knex').Knex} knex */
export async function seed(knex) {
  await retireLegacyDrafts(knex);

  for (const [trackIdx, p] of PROGRAMMES.entries()) {
    const courseIds = [];
    for (const c of p.courses) {
      const ext = WEBP_COURSES.has(c.slug) ? 'webp' : 'svg';
      const coverMediaId = await ensureCoverMedia(knex, {
        storage_key: `courses/${c.slug}.${ext}`,
        url: `/images/courses/${c.slug}.${ext}`,
        mime: ext === 'webp' ? 'image/webp' : 'image/svg+xml',
        alt: `${c.title} cover`,
      });
      await knex('courses')
        .insert({
          slug: c.slug,
          title: c.title,
          summary: c.summary,
          description_md: c.description_md,
          duration: c.duration,
          level: p.level,
          price_paise: c.price * 100,
          original_price_paise: c.original * 100,
          cover_media_id: coverMediaId,
          outcomes: c.outcomes,
          prerequisites: c.prerequisites,
          tools: c.tools,
          projects: c.projects,
          audience: c.audience,
          schedule: c.schedule,
          status: 'published',
          featured: Boolean(c.featured),
        })
        .onConflict('slug')
        .ignore();

      const row = await knex('courses').where({ slug: c.slug }).first('id', 'cover_media_id');
      if (!row) continue;
      if (!row.cover_media_id) {
        await knex('courses').where({ id: row.id }).update({ cover_media_id: coverMediaId });
      }
      courseIds.push(row.id);

      const hasModules = await knex('course_modules').where({ course_id: row.id }).first('id');
      if (!hasModules && c.modules?.length) {
        await knex('course_modules').insert(
          c.modules.map(([title, lessons], i) => ({
            course_id: row.id,
            position: i + 1,
            title,
            lessons: JSON.stringify(lessons),
          })),
        );
      }
    }

    const trackCoverId = await ensureCoverMedia(knex, {
      storage_key: `programs/${p.slug}.webp`,
      url: `/images/programs/${p.slug}.webp`,
      mime: 'image/webp',
      alt: `${p.name} cover`,
    });

    await knex('career_tracks')
      .insert({
        slug: p.slug,
        name: p.name,
        badge: p.badge,
        summary: p.summary,
        description: p.description,
        duration: p.duration,
        price_paise: p.price * 100,
        original_price_paise: p.original * 100,
        cover_media_id: trackCoverId,
        outcomes: p.outcomes,
        requirements: p.requirements,
        is_featured: true,
        status: 'published',
        sort_order: trackIdx + 1,
      })
      .onConflict('slug')
      .ignore();

    const track = await knex('career_tracks').where({ slug: p.slug }).first('id', 'cover_media_id');
    if (track && !track.cover_media_id) {
      await knex('career_tracks').where({ id: track.id }).update({ cover_media_id: trackCoverId });
    }
    if (track && courseIds.length) {
      await knex('career_track_courses')
        .insert(courseIds.map((course_id, i) => ({ track_id: track.id, course_id, position: i + 1 })))
        .onConflict(['track_id', 'course_id'])
        .ignore();
    }
  }
}
