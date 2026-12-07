import React, { useEffect, useMemo, useState } from "react";
import profile from "../data/profile";
import "../style/DynamicHome.css";

const GITHUB = "https://api.github.com";
const CACHE_MS = 6 * 60 * 60 * 1000;

function useCachedFetch(url, fallback = []) {
  const [data, setData] = useState(fallback);
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    let active = true;
    const key = "portfolio-cache:" + url;
    const readCache = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "null");
        if (saved && Date.now() - saved.time < CACHE_MS) return saved.data;
      } catch (_) {}
      return null;
    };
    const cached = readCache();
    if (cached) { setData(cached); setStatus("cached"); }
    fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then((response) => {
        if (!response.ok) throw new Error("Remote data unavailable");
        return response.json();
      })
      .then((result) => {
        if (!active) return;
        setData(result);
        setStatus("live");
        try { localStorage.setItem(key, JSON.stringify({ time: Date.now(), data: result })); } catch (_) {}
      })
      .catch(() => { if (active) setStatus(cached ? "cached" : "offline"); });
    return () => { active = false; };
  }, [url]);
  return { data, status };
}

function Arrow() { return <span aria-hidden="true">↗</span>; }

export default function DynamicHome() {
  const reposUrl = `${GITHUB}/users/${profile.github}/repos?sort=updated&per_page=100`;
  const eventsUrl = `${GITHUB}/users/${profile.github}/events/public?per_page=8`;
  const { data: repositories, status: repoStatus } = useCachedFetch(reposUrl);
  const { data: events, status: eventStatus } = useCachedFetch(eventsUrl);
  const [theme, setTheme] = useState(() => localStorage.getItem("portfolio-theme") || "light");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.portfolioTheme = theme;
    localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  const projects = useMemo(() => {
    if (!Array.isArray(repositories)) return [];
    const featured = profile.featuredRepos.map((name) => repositories.find((repo) => repo.name.toLowerCase() === name.toLowerCase())).filter(Boolean);
    const others = repositories.filter((repo) => !repo.fork && repo.name !== "portfolio_website" && !featured.some((item) => item.id === repo.id));
    return [...featured, ...others].slice(0, 6);
  }, [repositories]);

  const recentActivity = useMemo(() => Array.isArray(events) ? events.slice(0, 5) : [], [events]);
  const formatDate = (value) => new Date(value).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
  const activityLabel = (event) => {
    const action = event.payload?.action;
    if (event.type === "PushEvent") return `Pushed updates to ${event.repo?.name}`;
    if (event.type === "CreateEvent") return `Created ${event.payload?.ref_type || "a resource"} in ${event.repo?.name}`;
    if (event.type === "PullRequestEvent") return `${action || "Updated"} a pull request in ${event.repo?.name}`;
    if (event.type === "IssuesEvent") return `${action || "Updated"} an issue in ${event.repo?.name}`;
    return `Activity in ${event.repo?.name || "a repository"}`;
  };

  return (
    <main className="portfolio-shell">
      <nav className="topbar">
        <a className="wordmark" href="#home" aria-label="Home">SS<span>.</span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">☰</button>
        <div className={`nav-links ${menuOpen ? "is-open" : ""}`}>
          <a href="#work" onClick={() => setMenuOpen(false)}>Work</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#activity" onClick={() => setMenuOpen(false)}>Activity</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle colour theme">{theme === "light" ? "◐" : "☼"}</button>
        </div>
      </nav>

      <section className="hero section-wrap" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot" /> OPEN TO MEANINGFUL ENGINEERING CHALLENGES</div>
          <p className="hero-kicker">DATA ENGINEER · BUILDER · LIFELONG LEARNER</p>
          <h1>{profile.headline}</h1>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">Explore my work <Arrow /></a>
            <a className="button button-quiet" href={profile.resume} target="_blank" rel="noreferrer">View resume <Arrow /></a>
          </div>
          <div className="hero-meta"><span>{profile.location}</span><span>•</span><span>Building with data, one pipeline at a time</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of a data pipeline">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="data-node node-source">SOURCE<span>01</span></div>
          <div className="data-node node-transform">TRANSFORM<span>02</span></div>
          <div className="data-node node-output">INSIGHT<span>03</span></div>
          <div className="flow-line line-one" /><div className="flow-line line-two" />
          <div className="art-caption">FROM RAW DATA<br/><strong>TO REAL IMPACT</strong></div>
          <div className="art-index">FIG. 01 / DATA FLOW</div>
        </div>
      </section>

      <section className="ticker" aria-label="Technology areas">
        <div className="ticker-track">{[...profile.skills, ...profile.skills].map((skill, index) => <span key={skill + index}>{skill}<i>✳</i></span>)}</div>
      </section>

      <section className="section-wrap section-block" id="work">
        <div className="section-heading"><div><p className="eyebrow">01 / SELECTED WORK</p><h2>Things I’m building<span>.</span></h2></div><a className="text-link" href={`https://github.com/${profile.github}?tab=repositories`} target="_blank" rel="noreferrer">All repositories <Arrow /></a></div>
        <div className="live-note"><span className="status-dot" /> {repoStatus === "live" ? "Live from GitHub" : repoStatus === "loading" ? "Fetching GitHub projects…" : repoStatus === "cached" ? "Showing recently cached GitHub data" : "GitHub is temporarily unavailable · showing cached or fallback content"}</div>
        <div className="project-grid">
          {projects.length ? projects.map((repo, index) => <article className="project-card" key={repo.id}>
            <div className="project-card-top"><span>0{index + 1} / REPOSITORY</span><a href={repo.html_url} target="_blank" rel="noreferrer" aria-label={`Open ${repo.name} on GitHub`}><Arrow /></a></div>
            <h3>{repo.name.replace(/[-_]/g, " ")}</h3>
            <p>{repo.description || "A project from my GitHub workspace. Explore the repository for implementation details."}</p>
            <div className="project-card-foot"><span>{repo.language || "Code"}</span><span>★ {repo.stargazers_count}</span><span>Updated {formatDate(repo.updated_at)}</span></div>
          </article>) : <article className="project-card project-empty"><h3>Projects are loading</h3><p>Public repositories will appear here automatically. You can also explore the full GitHub profile.</p><a className="text-link" href={`https://github.com/${profile.github}?tab=repositories`}>Visit GitHub <Arrow /></a></article>}
        </div>
      </section>

      <section className="about-band" id="about"><div className="section-wrap about-layout">
        <div><p className="eyebrow">02 / A LITTLE ABOUT ME</p><h2>Engineering is the craft.<br/><em>Curiosity is the fuel.</em></h2></div>
        <div className="about-detail"><p>I enjoy turning messy, disconnected data into dependable systems. My work spans ingestion, transformation, orchestration and reporting — with a focus on making data workflows easier to trust and operate.</p><div className="experience-list">{profile.experience.map((item) => <div className="experience-item" key={item.role}><div><strong>{item.role}</strong><span>{item.company}</span><p>{item.detail}</p></div><small>{item.period}</small></div>)}</div></div>
      </div></section>

      <section className="section-wrap section-block" id="activity">
        <div className="section-heading"><div><p className="eyebrow">03 / RECENT SIGNALS</p><h2>Work in motion<span>.</span></h2></div><span className="activity-source">PUBLIC GITHUB ACTIVITY</span></div>
        <div className="activity-panel">
          <div className="activity-intro"><span className="activity-mark">↗</span><h3>Recent activity</h3><p>Updates from my public GitHub profile, refreshed automatically when available.</p><span className="live-note">{eventStatus === "live" ? "Live feed" : eventStatus === "cached" ? "Cached feed" : "Feed status: " + eventStatus}</span></div>
          <div className="activity-list">{recentActivity.length ? recentActivity.map((event) => <div className="activity-row" key={event.id}><span className="activity-bullet" /><div><strong>{activityLabel(event)}</strong><small>{formatDate(event.created_at)}</small></div></div>) : <p className="muted">No recent public events available. Visit GitHub for the complete contribution history.</p>}</div>
        </div>
      </section>

      <section className="section-wrap section-block now-block">
        <div><p className="eyebrow">04 / CURRENT FOCUS</p><h2>Always learning<span>.</span></h2><p className="muted">Areas I’m exploring and strengthening.</p></div>
        <div className="focus-tags">{profile.currentlyLearning.map((item) => <span key={item}>{item} <Arrow /></span>)}</div>
        <p className="education-line">{profile.education}</p>
      </section>

      <footer className="footer-wrap" id="contact"><div className="section-wrap footer-content"><p className="eyebrow">05 / GET IN TOUCH</p><h2>Have a data problem<br/>worth solving?</h2><a className="footer-email" href={`mailto:${profile.email}`}>{profile.email} <Arrow /></a><div className="footer-bottom"><span>© {new Date().getFullYear()} {profile.name}</span><div><a href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer">GitHub <Arrow /></a><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <Arrow /></a><a href={profile.resume} target="_blank" rel="noreferrer">Resume <Arrow /></a></div><span>Designed with intent · Built with React</span></div></div></footer>
    </main>
  );
}
