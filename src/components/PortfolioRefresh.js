import React, { useEffect, useMemo, useState } from "react";
import portfolioContent from "../data/portfolioContent";
import "./PortfolioRefresh.css";

const GITHUB_USER = "SoparkarSharvari";

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function PortfolioRefresh() {
  const [repositories, setRepositories] = useState([]);
  const [repoState, setRepoState] = useState("loading");
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    let active = true;
    fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`)
      .then((response) => {
        if (!response.ok) throw new Error("GitHub API is temporarily unavailable");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        const publicRepos = data
          .filter((repo) => !repo.fork)
          .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
        setRepositories(publicRepos);
        setRepoState("ready");
      })
      .catch(() => {
        if (active) setRepoState("error");
      });
    return () => { active = false; };
  }, []);

  const repoStats = useMemo(() => ({
    count: repositories.length,
    stars: repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0)
  }), [repositories]);

  const toggleTheme = () => setTheme((current) => current === "light" ? "dark" : "light");

  return (
    <main className={`portfolio-shell ${theme}`}>
      <nav className="portfolio-nav">
        <a className="wordmark" href="#top">SS<span>.</span></a>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#work">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#github">GitHub</a>
          <a href="#contact">Contact</a>
        </div>
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle colour theme">
          {theme === "light" ? "☾" : "☀"}
        </button>
      </nav>

      <section className="hero-section page-width" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> AVAILABLE FOR DATA ENGINEERING OPPORTUNITIES</p>
          <h1>Engineering<br /><em>better data</em><br />experiences.</h1>
          <p className="hero-intro">{portfolioContent.intro}</p>
          <div className="hero-actions">
            <a className="primary-link" href="#projects">Explore my work <Arrow /></a>
            <a className="text-link" href={portfolioContent.resume} target="_blank" rel="noreferrer">View résumé <Arrow /></a>
          </div>
          <div className="hero-meta">
            <span>{portfolioContent.location}</span><span>·</span><span>Python / SQL / Spark</span>
          </div>
        </div>
        <aside className="hero-aside">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="hero-monogram">S<span>.</span></div>
          <p className="aside-caption">DATA ENGINEERING<br />& ANALYTICS</p>
          <div className="aside-index">01 / 04</div>
        </aside>
      </section>

      <section className="intro-strip">
        <div className="page-width strip-inner">
          <span className="strip-label">A LITTLE ABOUT ME</span>
          <p>{portfolioContent.about}</p>
        </div>
      </section>

      <section className="content-section page-width" id="about">
        <div className="section-heading">
          <span className="section-number">01</span>
          <div><p className="eyebrow">WHAT I BRING</p><h2>Curiosity meets<br /><em>engineering.</em></h2></div>
        </div>
        <div className="skills-layout">
          <p className="section-lede">From ingestion to transformation to reporting, I like understanding the full journey of data—and improving the parts that slow teams down.</p>
          <div className="skill-cloud">
            {portfolioContent.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}
          </div>
        </div>
      </section>

      <section className="content-section experience-section" id="work">
        <div className="page-width">
          <div className="section-heading">
            <span className="section-number">02</span>
            <div><p className="eyebrow">THE JOURNEY SO FAR</p><h2>Experience that<br /><em>moves data forward.</em></h2></div>
          </div>
          <div className="timeline">
            {portfolioContent.experience.map((item, index) => (
              <article className="timeline-item" key={item.company + item.period}>
                <div className="timeline-marker">{String(index + 1).padStart(2, "0")}</div>
                <div className="timeline-main">
                  <div className="timeline-top"><div><h3>{item.role}</h3><p className="company-name">{item.company} · {item.location}</p></div><span className="period">{item.period}</span></div>
                  <ul>{item.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section page-width" id="projects">
        <div className="section-heading">
          <span className="section-number">03</span>
          <div><p className="eyebrow">SELECTED WORK</p><h2>Projects with<br /><em>purpose.</em></h2></div>
        </div>
        <div className="project-grid">
          {portfolioContent.featuredProjects.map((project, index) => (
            <a className="project-card" href={project.url} target="_blank" rel="noreferrer" key={project.name}>
              <div className="project-card-top"><span>FEATURED PROJECT / 0{index + 1}</span><Arrow /></div>
              <div className="project-symbol">{index === 0 ? "⌁" : "↗"}</div>
              <h3>{project.name}</h3><p>{project.description}</p>
              <div className="project-tags">{project.stack.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <span className="project-visit">View repository <Arrow /></span>
            </a>
          ))}
        </div>
      </section>

      <section className="content-section github-section" id="github">
        <div className="page-width">
          <div className="github-heading">
            <div className="section-heading">
              <span className="section-number">04</span>
              <div><p className="eyebrow">AUTOMATICALLY SYNCED FROM GITHUB</p><h2>Recent code,<br /><em>real progress.</em></h2></div>
            </div>
            <a className="text-link" href={portfolioContent.github} target="_blank" rel="noreferrer">Open GitHub profile <Arrow /></a>
          </div>
          {repoState === "loading" && <p className="repo-message">Fetching public repositories…</p>}
          {repoState === "error" && <p className="repo-message">GitHub data could not be loaded right now. Visit the profile for the latest repositories.</p>}
          {repoState === "ready" && <>
            <div className="repo-stats"><span><strong>{repoStats.count}</strong> public repositories</span><span><strong>{repoStats.stars}</strong> stars across repositories</span><span>Updated automatically from GitHub</span></div>
            <div className="repo-grid">
              {repositories.slice(0, 6).map((repo) => (
                <a className="repo-card" href={repo.html_url} target="_blank" rel="noreferrer" key={repo.id}>
                  <div className="repo-card-title">{repo.name}<Arrow /></div>
                  <p>{repo.description || "No description added yet."}</p>
                  <div className="repo-card-meta"><span>{repo.language || "Code"}</span><span>★ {repo.stargazers_count}</span><span>{new Date(repo.pushed_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span></div>
                </a>
              ))}
            </div>
          </>}
        </div>
      </section>

      <footer className="portfolio-footer page-width" id="contact">
        <p className="eyebrow">HAVE A DATA PROBLEM TO SOLVE?</p>
        <h2>Let's build something<br /><em>that matters.</em></h2>
        <a className="primary-link" href={`mailto:${portfolioContent.email}`}>Get in touch <Arrow /></a>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {portfolioContent.name}</span>
          <div><a href={portfolioContent.github} target="_blank" rel="noreferrer">GitHub</a><a href={portfolioContent.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={`mailto:${portfolioContent.email}`}>Email</a></div>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}

export default PortfolioRefresh;
