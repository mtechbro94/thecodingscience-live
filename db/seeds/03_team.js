/**
 * The trainer team (name, specialization, expertise, photo). Safe in production and a no-op once any team member exists,
 * so edits made in the admin panel are never overwritten. Upload photos in Admin → Team.
 * @param {import('knex').Knex} knex
 */
const TEAM = [
  { slug: 'er-aaqib-mir', name: 'Er. Aaqib Mir', specialization: 'AI, Machine Learning & MLOps', image_url: '/images/team/aaqib.jpg', expertise: ['Python Programming', 'Machine Learning', 'Deep Learning', 'MLOps', 'Generative AI (GenAI)', 'Django (Web Development)', 'SQL (Databases)', 'Data Analytics'] },
  { slug: 'aamir-hameed-mir', name: 'Aamir Hameed Mir', specialization: 'Generative & Agentic AI', image_url: '/images/team/aamir.jpg', expertise: ['Agentic AI (AI Agents)', 'Generative AI (GenAI)', 'Machine Learning', 'C Programming', 'Data Structures & Algorithms (DSA)', 'Python Programming', 'SQL (Databases)'] },
  { slug: 'er-suhaib-khan', name: 'Er. Suhaib Khan', specialization: 'Full Stack Web & DevOps', image_url: '/images/team/suhaib.jpg', expertise: ['Full Stack Web Development', 'JavaScript (ES6+)', 'React (Frontend Development)', 'Node.js (Backend Development)', 'MongoDB (NoSQL Database)', 'DevOps (CI/CD, Docker, etc.)', 'System Design (Scalable & Production Systems)'] },
  { slug: 'jaffar-hamid-bhat', name: 'Jaffar Hamid Bhat', specialization: 'Cybersecurity & CS Foundations', image_url: '/images/team/jaffar.jpg', expertise: ['Computer Science Foundations (CS Basics & Core Concepts)', 'MS Office (Word, Excel, PowerPoint, etc.)', 'Networking (Fundamentals & Configuration)', 'Ethical Hacking & Penetration Testing (Cybersecurity)'] },
  { slug: 'muzamil-aslam', name: 'Muzamil Aslam', specialization: 'Data Science, Power BI & AI Tools', image_url: '/images/team/muzamil.jpg', expertise: ['Python Programming', 'Power BI (Data Visualization)', 'Excel (Advanced & Automation)', 'AI Tools & Automation (Productivity & Workflows)', 'Vibe Coding (AI-assisted Development)', 'Data Science & Analytics (Data Analysis, Visualization & BI)'] },
];

export async function seed(knex) {
  if ((await knex('team_members').first('id'))) return;
  await knex('team_members').insert(TEAM.map((m, i) => ({ ...m, sort_order: i + 1 })));
}
