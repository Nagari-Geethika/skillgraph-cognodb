export const queries = {
  health: `
    RETURN 1 AS ok
  `,

  developers: `
    MATCH (d:Developer)
    RETURN d.id AS id, d.name AS name, d.email AS email
    ORDER BY d.name
  `,

  developer: `
    MATCH (d:Developer {id: $developerId})
    OPTIONAL MATCH (d)-[hs:HAS_SKILL]->(s:Skill)
    OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
    RETURN
      d.id AS id,
      d.name AS name,
      d.email AS email,
      collect(DISTINCT {
        id: s.id,
        name: s.name,
        category: s.category,
        level: hs.level,
        years: hs.years
      }) AS skills,
      collect(DISTINCT {
        id: p.id,
        name: p.name,
        description: p.description
      }) AS projects
  `,

  recommendations: `
    MATCH (d:Developer {id: $developerId})
          -[:HAS_SKILL]->(s:Skill)
          <-[:REQUIRES]-(j:Job)
    WITH d, j, collect(DISTINCT s) AS matched
    OPTIONAL MATCH (j)-[:REQUIRES]->(required:Skill)
    WITH d, j, matched, collect(DISTINCT required) AS required
    RETURN
      j.id AS id,
      j.title AS title,
      j.company AS company,
      j.level AS level,
      size(matched) AS matchedCount,
      size(required) AS requiredCount,
      [skill IN matched | skill.name] AS matchedSkills,
      [skill IN required WHERE NOT skill IN matched | skill.name] AS missingSkills
    ORDER BY matchedCount DESC, missingSkills, j.title
    LIMIT 10
  `,

  relatedSkills: `
    MATCH (d:Developer {id: $developerId})
          -[:HAS_SKILL]->(s1:Skill)
          -[:RELATED_TO*1..2]->(s2:Skill)
    WHERE NOT (d)-[:HAS_SKILL]->(s2)
    RETURN DISTINCT
      s2.id AS id,
      s2.name AS name,
      s2.category AS category
    ORDER BY s2.category, s2.name
    LIMIT 20
  `,

  graph: `
    MATCH (n)
    WITH collect(DISTINCT {
      id: coalesce(n.id, n.name),
      label: coalesce(n.name, n.title, n.id),
      type: head(labels(n))
    }) AS nodes
    MATCH (a)-[r]->(b)
    RETURN
      nodes,
      collect(DISTINCT {
        source: coalesce(a.id, a.name),
        target: coalesce(b.id, b.name),
        type: type(r)
      }) AS relationships
  `
};
