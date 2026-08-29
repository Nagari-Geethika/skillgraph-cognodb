import { useEffect, useMemo, useState } from 'react';

const API = import.meta.env.VITE_API_URL || '';

async function api(path) {
  const response = await fetch(`${API}${path}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || 'Request failed');
  return body;
}

function App() {
  const [developers, setDevelopers] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [developer, setDeveloper] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [relatedSkills, setRelatedSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/developers')
      .then((data) => {
        setDevelopers(data);
        if (data[0]) setSelectedId(data[0].id);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    setDetailLoading(true);
    setError('');

    Promise.all([
      api(`/api/developers/${selectedId}`),
      api(`/api/developers/${selectedId}/recommendations`),
      api(`/api/developers/${selectedId}/related-skills`)
    ])
      .then(([profile, jobs, related]) => {
        setDeveloper(profile);
        setRecommendations(jobs);
        setRelatedSkills(related);
      })
      .catch((err) => setError(err.message))
      .finally(() => setDetailLoading(false));
  }, [selectedId]);

  const stats = useMemo(() => ({
    skills: developer?.skills?.length || 0,
    projects: developer?.projects?.length || 0,
    recommendations: recommendations.length
  }), [developer, recommendations]);

  if (loading) return <div className="screen-state">Loading SkillGraph…</div>;

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">COGNODB • GRAPH-POWERED CAREER EXPLORER</p>
          <h1>SkillGraph</h1>
          <p className="hero-copy">
            Explore how developers, skills, projects and jobs connect.
          </p>
        </div>

        <div className="db-pill">
          <span className="pulse"></span>
          Live graph
        </div>
      </header>

      <main className="container">
        {error && (
          <div className="alert">
            <strong>Something went wrong.</strong> {error}
          </div>
        )}

        <section className="selector-card">
          <div>
            <span className="label">Developer</span>
            <h2>Choose a profile</h2>
          </div>

          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {developers.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </section>

        {detailLoading ? (
          <div className="loading-card">Traversing the graph…</div>
        ) : developer ? (
          <>
            <section className="profile-grid">
              <article className="profile-card">
                <div className="avatar">
                  {developer.name.charAt(0)}
                </div>
                <div>
                  <p className="label">Developer profile</p>
                  <h2>{developer.name}</h2>
                  <p className="muted">{developer.email}</p>
                </div>
              </article>

              <Stat label="Current skills" value={stats.skills} />
              <Stat label="Projects" value={stats.projects} />
              <Stat label="Job matches" value={stats.recommendations} />
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">1-HOP CONNECTIONS</p>
                  <h2>Current skill set</h2>
                </div>
                <span className="count">{developer.skills.length}</span>
              </div>

              <div className="skill-grid">
                {developer.skills.map((skill) => (
                  <div className="skill-card" key={skill.id}>
                    <div>
                      <strong>{skill.name}</strong>
                      <span>{skill.category}</span>
                    </div>
                    <small>{skill.level} · {skill.years}y</small>
                  </div>
                ))}
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">GRAPH RECOMMENDATION</p>
                  <h2>Best-fit jobs</h2>
                </div>
              </div>

              {recommendations.length === 0 ? (
                <div className="empty">No matching jobs found yet.</div>
              ) : (
                <div className="job-list">
                  {recommendations.map((job) => (
                    <article className="job-card" key={job.id}>
                      <div className="job-main">
                        <div className="company-logo">{job.company.charAt(0)}</div>
                        <div>
                          <h3>{job.title}</h3>
                          <p>{job.company} · {job.level}</p>
                        </div>
                      </div>

                      <div className="match">
                        <strong>{job.matchedCount}/{job.requiredCount}</strong>
                        <span>skills matched</span>
                      </div>

                      <div className="tags">
                        {job.matchedSkills.map((skill) => (
                          <span className="tag good" key={`m-${job.id}-${skill}`}>
                            ✓ {skill}
                          </span>
                        ))}
                        {job.missingSkills.map((skill) => (
                          <span className="tag missing" key={`x-${job.id}-${skill}`}>
                            + {skill}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="two-column">
              <article className="section compact">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">2-HOP TRAVERSAL</p>
                    <h2>Related skills</h2>
                  </div>
                </div>
                <p className="section-copy">
                  Skills discovered by following <code>RELATED_TO</code> edges up to two hops.
                </p>
                <div className="related-list">
                  {relatedSkills.map((skill) => (
                    <span className="related" key={skill.id}>
                      {skill.name}
                    </span>
                  ))}
                </div>
              </article>

              <article className="section compact">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">PROJECT HISTORY</p>
                    <h2>Projects</h2>
                  </div>
                </div>
                <div className="project-list">
                  {developer.projects.map((project) => (
                    <div className="project" key={project.id}>
                      <strong>{project.name}</strong>
                      <p>{project.description}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="explain-card">
              <div>
                <p className="eyebrow">WHY GRAPH?</p>
                <h2>The answer is a path.</h2>
              </div>
              <p>
                SkillGraph connects a developer → skill → related skill → job.
                That variable-depth relationship is naturally expressed as a graph
                traversal instead of a chain of fixed relational joins.
              </p>
            </section>
          </>
        ) : (
          <div className="empty">No developer data is available.</div>
        )}
      </main>

      <footer>
        Built for the Wexa AI CognoDB take-home assignment.
      </footer>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <article className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default App;
