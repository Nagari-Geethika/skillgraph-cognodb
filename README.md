# SkillGraph — CognoDB Graph Database Application

A full-stack take-home assignment project for Wexa AI's CognoDB challenge.

## Use case

**SkillGraph** helps a developer discover suitable jobs and identify missing skills by traversing connections between developers, skills, projects, and jobs.

### Why a graph database?

The important questions are about **relationships**:

- Which jobs match most of a developer's current skills?
- Which skills are connected to skills the developer already knows?
- Which skills are missing for a target job?
- What projects demonstrate a developer's skills?

In a relational database, these questions require several joins and, for variable-depth skill relationships, recursive queries. In a graph database, the relationship itself is first-class data and Cypher can express the traversal directly.

CognoDB speaks Cypher over Bolt 5.0–5.4 and works with the official Neo4j JavaScript driver.

## Graph model

```mermaid
graph TD
    D[Developer] -->|HAS_SKILL| S[Skill]
    D -->|WORKED_ON| P[Project]
    D -->|INTERESTED_IN| J[Job]
    J -->|REQUIRES| S
    S -->|RELATED_TO| S
    P -->|USES| S
```

### Main labels

- `Developer(id, name, email)`
- `Skill(id, name, category)`
- `Job(id, title, company, level)`
- `Project(id, name, description)`

### Main relationships

- `Developer -[:HAS_SKILL {level, years}]-> Skill`
- `Developer -[:WORKED_ON]-> Project`
- `Developer -[:INTERESTED_IN]-> Job`
- `Job -[:REQUIRES]-> Skill`
- `Skill -[:RELATED_TO]-> Skill`
- `Project -[:USES]-> Skill`

## Project structure

```text
skillgraph-cognodb/
├── backend/
│   ├── src/
│   │   ├── db.js
│   │   ├── queries.js
│   │   └── server.js
│   ├── scripts/
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## 1. Create a CognoDB Cloud instance

1. Create an account at the CognoDB Cloud console.
2. Create a free `c0` instance.
3. Copy the `bolt+s://...` connection URI.
4. Copy the generated password immediately because the assignment says it is shown once.

CognoDB uses the official Neo4j drivers; no CognoDB-specific SDK is required.

## 2. Backend setup

Open a terminal:

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
COGNODB_URI=bolt+s://YOUR_INSTANCE_ID.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=YOUR_PASSWORD
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Never commit `.env`.

Start the API:

```bash
npm run dev
```

Test:

```text
http://localhost:5000/api/health
```

## 3. Load realistic seed data

In another terminal:

```bash
cd backend
npm run seed
```

The seed is idempotent: it uses `MERGE`, so it can be run more than once without intentionally creating duplicates.

## 4. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, normally:

```text
http://localhost:5173
```

## 5. Main Cypher queries

### A. Job recommendations

Find jobs that share required skills with a developer, then calculate missing skills:

```cypher
MATCH (d:Developer {id: $developerId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(j:Job)
WITH d, j, collect(DISTINCT s) AS matched
OPTIONAL MATCH (j)-[:REQUIRES]->(required:Skill)
WITH d, j, matched, collect(DISTINCT required) AS required
RETURN
  j.id AS id,
  j.title AS title,
  j.company AS company,
  j.level AS level,
  size(matched) AS matchedCount,
  [skill IN matched | skill.name] AS matchedSkills,
  [skill IN required WHERE NOT skill IN matched | skill.name] AS missingSkills
ORDER BY matchedCount DESC, j.title
LIMIT 10
```

### B. Multi-hop traversal

This finds skills up to two relationship hops away from a developer's current skills and then finds jobs requiring those related skills:

```cypher
MATCH (d:Developer {id: $developerId})
      -[:HAS_SKILL]->(s1:Skill)
      -[:RELATED_TO*1..2]->(s2:Skill)
      <-[:REQUIRES]-(j:Job)
WHERE NOT (d)-[:HAS_SKILL]->(s2)
RETURN DISTINCT
  j.id AS id,
  j.title AS title,
  j.company AS company,
  s2.name AS bridgeSkill
ORDER BY j.title
LIMIT 10
```

This is a good demonstration of why a graph is useful: the depth is part of the query pattern rather than requiring a fixed set of relational joins.

### C. Developer skill neighbourhood

```cypher
MATCH (d:Developer {id: $developerId})-[:HAS_SKILL]->(s:Skill)
OPTIONAL MATCH (s)-[:RELATED_TO*1..2]->(related:Skill)
WHERE NOT (d)-[:HAS_SKILL]->(related)
RETURN d.name AS developer,
       collect(DISTINCT s.name) AS currentSkills,
       collect(DISTINCT related.name) AS relatedSkills
```

## 6. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Database connectivity |
| GET | `/api/developers` | List developers |
| GET | `/api/developers/:id` | Developer profile |
| GET | `/api/developers/:id/recommendations` | Job recommendations |
| GET | `/api/developers/:id/related-skills` | Multi-hop skill traversal |
| GET | `/api/graph` | Graph data for the UI |

## 7. Demo flow for the screen recording

1. Open SkillGraph.
2. Select a developer.
3. Show current skills and projects.
4. Show recommended jobs.
5. Point out matched and missing skills.
6. Show the related-skill section.
7. Explain the graph model.
8. Briefly show the repository and README.
9. Open CognoDB and show the live data.

Keep the recording short, around 2–4 minutes.

## 8. Deployment

### Backend

Deploy the `backend` directory to a Node-compatible hosting service.

Environment variables:

```text
COGNODB_URI
COGNODB_USERNAME
COGNODB_PASSWORD
PORT
CLIENT_ORIGIN
```

Set `CLIENT_ORIGIN` to your deployed frontend URL.

### Frontend

Deploy the `frontend` directory to a static hosting service.

Set:

```env
VITE_API_URL=https://YOUR-BACKEND-URL
```

Then rebuild/redeploy.

## 9. Submission checklist

- [ ] GitHub repository
- [ ] Full source code
- [ ] Seed script
- [ ] Parameterized Cypher
- [ ] Multi-hop query
- [ ] Relationally awkward graph query
- [ ] README with graph diagram
- [ ] Screenshots
- [ ] Hosted application demo link
- [ ] Short screen recording
- [ ] CognoDB instance still running
- [ ] `.env` and secrets NOT committed

## Interview preparation

Be ready to explain:

1. Why SkillGraph is a graph problem.
2. What each node and relationship represents.
3. Why `MERGE` is used in the seed script.
4. Why Cypher parameters are used instead of string concatenation.
5. How the multi-hop query works.
6. How the frontend communicates with the backend.
7. Why the database password is stored in environment variables.
8. What happens when CognoDB is unavailable.
