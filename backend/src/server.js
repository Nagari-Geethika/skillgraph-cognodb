import express from 'express';
import cors from 'cors';
import neo4j from 'neo4j-driver';
import { driver, closeDriver } from './db.js';
import { queries } from './queries.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
}));
app.use(express.json());

function recordToObject(record) {
  return record.toObject();
}

function serialize(value) {
  if (neo4j.isInt(value)) return value.toNumber();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, serialize(v)])
    );
  }
  return value;
}

async function run(query, params = {}) {
  const session = driver.session();
  try {
    const result = await session.run(query, params);
    return result.records.map(recordToObject).map(serialize);
  } finally {
    await session.close();
  }
}

app.get('/api/health', async (_req, res) => {
  try {
    await run(queries.health);
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error(error);
    res.status(503).json({
      status: 'error',
      database: 'unreachable',
      message: 'CognoDB is currently unavailable.'
    });
  }
});

app.get('/api/developers', async (_req, res) => {
  try {
    res.json(await run(queries.developers));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load developers.' });
  }
});

app.get('/api/developers/:id', async (req, res) => {
  try {
    const rows = await run(queries.developer, {
      developerId: req.params.id
    });

    if (!rows.length) {
      return res.status(404).json({ message: 'Developer not found.' });
    }

    const data = rows[0];
    data.skills = (data.skills || []).filter((s) => s.id);
    data.projects = (data.projects || []).filter((p) => p.id);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load developer.' });
  }
});

app.get('/api/developers/:id/recommendations', async (req, res) => {
  try {
    res.json(await run(queries.recommendations, {
      developerId: req.params.id
    }));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not calculate recommendations.' });
  }
});

app.get('/api/developers/:id/related-skills', async (req, res) => {
  try {
    res.json(await run(queries.relatedSkills, {
      developerId: req.params.id
    }));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load related skills.' });
  }
});

app.get('/api/graph', async (_req, res) => {
  try {
    const rows = await run(queries.graph);
    res.json(rows[0] || { nodes: [], relationships: [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not load graph.' });
  }
});

const server = app.listen(PORT, () => {
  console.log(`SkillGraph API running at http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
  server.close();
  await closeDriver();
  process.exit(0);
});
