/**
 * The trainer team (name, expertise, photo). Safe in production and a no-op once any team member exists,
 * so edits made in the admin panel are never overwritten. Upload photos in Admin → Team.
 * @param {import('knex').Knex} knex
 */
const TEAM = [
  { name: 'Er. Aaqib Mir', image_url: '/images/team/aaqib.webp', expertise: ['Python Programming', 'Machine Learning', 'Deep Learning', 'MLOps', 'Generative AI (GenAI)', 'Django (Web Development)', 'SQL (Databases)', 'Data Analytics'] },
  { name: 'Aamir Hameed Mir', image_url: null, expertise: ['Agentic AI (AI Agents)', 'Generative AI (GenAI)', 'Machine Learning', 'C Programming', 'Data Structures & Algorithms (DSA)', 'Python Programming', 'SQL (Databases)'] },
  { name: 'Er. Suhaib', image_url: null, expertise: ['Full Stack Web Development', 'JavaScript (ES6+)', 'React (Frontend Development)', 'Node.js (Backend Development)', 'MongoDB (NoSQL Database)', 'DevOps (CI/CD, Docker, etc.)', 'System Design (Scalable & Production Systems)'] },
  { name: 'Jaffar Hameed Bhat', image_url: '/images/team/jaffar.webp', expertise: ['Computer Science Foundations (CS Basics & Core Concepts)', 'MS Office (Word, Excel, PowerPoint, etc.)', 'Networking (Fundamentals & Configuration)', 'Ethical Hacking & Penetration Testing (Cybersecurity)'] },
  { name: 'Muzamil Aslam', image_url: null, expertise: ['Python Programming', 'Power BI (Data Visualization)', 'Excel (Advanced & Automation)', 'AI Tools & Automation (Productivity & Workflows)', 'Vibe Coding (AI-assisted Development)', 'Data Science & Analytics (Data Analysis, Visualization & BI)'] },
];

export async function seed(knex) {
  if ((await knex('team_members').first('id'))) return;
  await knex('team_members').insert(TEAM.map((m, i) => ({ ...m, sort_order: i + 1 })));
}
