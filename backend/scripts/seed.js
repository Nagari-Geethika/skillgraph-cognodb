import 'dotenv/config';
import { driver, closeDriver } from '../src/db.js';

const developers = [
  { id: 'dev-1', name: 'Geethika', email: 'geethika@example.com' },
  { id: 'dev-2', name: 'Arjun', email: 'arjun@example.com' },
  { id: 'dev-3', name: 'Meera', email: 'meera@example.com' }
];

const skills = [
  { id: 'skill-js', name: 'JavaScript', category: 'Frontend' },
  { id: 'skill-react', name: 'React', category: 'Frontend' },
  { id: 'skill-html', name: 'HTML', category: 'Frontend' },
  { id: 'skill-css', name: 'CSS', category: 'Frontend' },
  { id: 'skill-node', name: 'Node.js', category: 'Backend' },
  { id: 'skill-express', name: 'Express', category: 'Backend' },
  { id: 'skill-python', name: 'Python', category: 'Backend' },
  { id: 'skill-sql', name: 'SQL', category: 'Database' },
  { id: 'skill-mongodb', name: 'MongoDB', category: 'Database' },
  { id: 'skill-docker', name: 'Docker', category: 'DevOps' },
  { id: 'skill-typescript', name: 'TypeScript', category: 'Frontend' },
  { id: 'skill-git', name: 'Git', category: 'Tools' }
];

const jobs = [
  {
    id: 'job-frontend',
    title: 'Junior Frontend Developer',
    company: 'PixelWorks',
    level: 'Entry'
  },
  {
    id: 'job-fullstack',
    title: 'Junior Full Stack Developer',
    company: 'NexaLabs',
    level: 'Entry'
  },
  {
    id: 'job-backend',
    title: 'Backend Developer',
    company: 'CloudNest',
    level: 'Entry'
  },
  {
    id: 'job-react',
    title: 'React Developer',
    company: 'BrightApps',
    level: 'Entry'
  }
];

const projects = [
  {
    id: 'project-portfolio',
    name: 'Responsive Portfolio',
    description: 'A responsive personal portfolio built with HTML, CSS, JavaScript and React.'
  },
  {
    id: 'project-shop',
    name: 'Mini E-commerce App',
    description: 'A small full-stack shopping application with product and order flows.'
  },
  {
    id: 'project-api',
    name: 'Developer API',
    description: 'REST API for developer profiles and job recommendations.'
  }
];

const developerSkills = [
  { developerId: 'dev-1', skillId: 'skill-js', level: 'Intermediate', years: 1 },
  { developerId: 'dev-1', skillId: 'skill-react', level: 'Intermediate', years: 1 },
  { developerId: 'dev-1', skillId: 'skill-html', level: 'Advanced', years: 2 },
  { developerId: 'dev-1', skillId: 'skill-css', level: 'Advanced', years: 2 },
  { developerId: 'dev-1', skillId: 'skill-python', level: 'Beginner', years: 1 },
  { developerId: 'dev-1', skillId: 'skill-git', level: 'Intermediate', years: 1 },

  { developerId: 'dev-2', skillId: 'skill-js', level: 'Advanced', years: 3 },
  { developerId: 'dev-2', skillId: 'skill-node', level: 'Advanced', years: 2 },
  { developerId: 'dev-2', skillId: 'skill-express', level: 'Advanced', years: 2 },
  { developerId: 'dev-2', skillId: 'skill-mongodb', level: 'Intermediate', years: 2 },
  { developerId: 'dev-2', skillId: 'skill-docker', level: 'Beginner', years: 1 },

  { developerId: 'dev-3', skillId: 'skill-python', level: 'Advanced', years: 3 },
  { developerId: 'dev-3', skillId: 'skill-sql', level: 'Advanced', years: 3 },
  { developerId: 'dev-3', skillId: 'skill-git', level: 'Intermediate', years: 2 },
  { developerId: 'dev-3', skillId: 'skill-docker', level: 'Intermediate', years: 1 }
];

const jobSkills = [
  ['job-frontend', 'skill-js'],
  ['job-frontend', 'skill-react'],
  ['job-frontend', 'skill-html'],
  ['job-frontend', 'skill-css'],

  ['job-fullstack', 'skill-js'],
  ['job-fullstack', 'skill-react'],
  ['job-fullstack', 'skill-node'],
  ['job-fullstack', 'skill-mongodb'],
  ['job-fullstack', 'skill-git'],

  ['job-backend', 'skill-node'],
  ['job-backend', 'skill-express'],
  ['job-backend', 'skill-sql'],
  ['job-backend', 'skill-docker'],

  ['job-react', 'skill-react'],
  ['job-react', 'skill-typescript'],
  ['job-react', 'skill-js'],
  ['job-react', 'skill-css']
];

const relatedSkills = [
  ['skill-js', 'skill-typescript'],
  ['skill-js', 'skill-node'],
  ['skill-react', 'skill-typescript'],
  ['skill-react', 'skill-node'],
  ['skill-html', 'skill-css'],
  ['skill-css', 'skill-react'],
  ['skill-node', 'skill-express'],
  ['skill-node', 'skill-docker'],
  ['skill-express', 'skill-mongodb'],
  ['skill-python', 'skill-sql'],
  ['skill-sql', 'skill-mongodb'],
  ['skill-git', 'skill-docker']
];

const projectSkills = [
  ['project-portfolio', 'skill-html'],
  ['project-portfolio', 'skill-css'],
  ['project-portfolio', 'skill-js'],
  ['project-portfolio', 'skill-react'],
  ['project-shop', 'skill-react'],
  ['project-shop', 'skill-node'],
  ['project-shop', 'skill-mongodb'],
  ['project-api', 'skill-node'],
  ['project-api', 'skill-express'],
  ['project-api', 'skill-sql']
];

const developerProjects = [
  ['dev-1', 'project-portfolio'],
  ['dev-1', 'project-shop'],
  ['dev-2', 'project-shop'],
  ['dev-2', 'project-api'],
  ['dev-3', 'project-api']
];

const developerJobs = [
  ['dev-1', 'job-react'],
  ['dev-1', 'job-fullstack'],
  ['dev-2', 'job-backend'],
  ['dev-3', 'job-backend']
];

const session = driver.session();

try {
  await session.executeWrite(async (tx) => {
    await tx.run(`
      UNWIND $rows AS row
      MERGE (d:Developer {id: row.id})
      SET d.name = row.name, d.email = row.email
    `, { rows: developers });

    await tx.run(`
      UNWIND $rows AS row
      MERGE (s:Skill {id: row.id})
      SET s.name = row.name, s.category = row.category
    `, { rows: skills });

    await tx.run(`
      UNWIND $rows AS row
      MERGE (j:Job {id: row.id})
      SET j.title = row.title, j.company = row.company, j.level = row.level
    `, { rows: jobs });

    await tx.run(`
      UNWIND $rows AS row
      MERGE (p:Project {id: row.id})
      SET p.name = row.name, p.description = row.description
    `, { rows: projects });

    await tx.run(`
      UNWIND $rows AS row
      MATCH (d:Developer {id: row.developerId})
      MATCH (s:Skill {id: row.skillId})
      MERGE (d)-[r:HAS_SKILL]->(s)
      SET r.level = row.level, r.years = row.years
    `, { rows: developerSkills });

    await tx.run(`
      UNWIND $rows AS row
      MATCH (j:Job {id: row[0]})
      MATCH (s:Skill {id: row[1]})
      MERGE (j)-[:REQUIRES]->(s)
    `, { rows: jobSkills });

    await tx.run(`
      UNWIND $rows AS row
      MATCH (a:Skill {id: row[0]})
      MATCH (b:Skill {id: row[1]})
      MERGE (a)-[:RELATED_TO]->(b)
    `, { rows: relatedSkills });

    await tx.run(`
      UNWIND $rows AS row
      MATCH (p:Project {id: row[0]})
      MATCH (s:Skill {id: row[1]})
      MERGE (p)-[:USES]->(s)
    `, { rows: projectSkills });

    await tx.run(`
      UNWIND $rows AS row
      MATCH (d:Developer {id: row[0]})
      MATCH (p:Project {id: row[1]})
      MERGE (d)-[:WORKED_ON]->(p)
    `, { rows: developerProjects });

    await tx.run(`
      UNWIND $rows AS row
      MATCH (d:Developer {id: row[0]})
      MATCH (j:Job {id: row[1]})
      MERGE (d)-[:INTERESTED_IN]->(j)
    `, { rows: developerJobs });
  });

  const counts = await session.executeRead(async (tx) => {
    const result = await tx.run(`
      MATCH (n)
      WITH count(n) AS nodes
      MATCH ()-[r]->()
      RETURN nodes, count(r) AS relationships
    `);
    return result.records[0].toObject();
  });

  console.log('Seed completed.');
  console.log(`Nodes: ${counts.nodes.toNumber()}`);
  console.log(`Relationships: ${counts.relationships.toNumber()}`);
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  await session.close();
  await closeDriver();
}
