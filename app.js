// Manav Sharma — portfolio. React from a CDN with htm templates: no build step.
// All project content lives in projects.json.
import { createElement, Fragment, useEffect, useMemo, useRef, useState, useCallback } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client?deps=react@18.3.1";
import htm from "https://esm.sh/htm@3.1.1";

const html = htm.bind(createElement);

const PROFILE = {
  name: "Manav Sharma",
  github: "https://github.com/Manavsharma19",
  linkedin: "https://www.linkedin.com/in/manavsharma295/",
  cv: "assets/Manav-Sharma-CV.pdf",
  about: [
    "Hi, I'm Manav, a software developer in Cork, Ireland, with an MSc in Artificial Intelligence at Munster Technological University, where I also completed a BSc (Hons.) in Software Development.",
    "I like building things that solve real problems, from full-stack applications to AI agents and optimisation algorithms. My thesis explores metaheuristic approaches to routing payments on Bitcoin's Lightning Network.",
    "I'm open to software and AI engineering roles.",
  ],
};

const GENRE_HUES = {
  "ai-ml": "#8b7cf6",
  nlp: "#2dd4bf",
  optimisation: "#ffb547",
  agents: "#fb7185",
  "full-stack": "#60a5fa",
  mobile: "#4ade80",
  systems: "#94a3b8",
  "web-design": "#f472b6",
};

// ---------- Small helpers ----------
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashString = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

// ---------- Icons ----------
const Svg = ({ children, label }) => html`
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden=${label ? undefined : "true"} role=${label ? "img" : undefined} aria-label=${label}>${children}</svg>`;

const GitHubIcon = () => html`
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/>
  </svg>`;
const LinkedInIcon = () => html`
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>
  </svg>`;
const InfoIcon = () => html`<${Svg}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></${Svg}>`;
const CloseIcon = () => html`<${Svg}><path d="M6 6l12 12M18 6L6 18" /></${Svg}>`;
const ChevronIcon = ({ dir }) => html`<${Svg}>${dir === "left" ? html`<path d="M15 5l-7 7 7 7" />` : html`<path d="M9 5l7 7-7 7" />`}</${Svg}>`;
const FileIcon = () => html`<${Svg}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></${Svg}>`;

// One line-icon per genre, used on generated posters.
const GENRE_ICONS = {
  "ai-ml": html`<g><circle cx="6" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><path d="M8 6.8l2.5 4M8 17.2l2.5-4M14 12h2" /></g>`,
  nlp: html`<g><path d="M4 5h16v10H9l-5 4z" /><path d="M8 9h8M8 12h5" /></g>`,
  optimisation: html`<g><circle cx="5" cy="18" r="2" /><circle cx="19" cy="6" r="2" /><path d="M7 18h4a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3h0" /></g>`,
  agents: html`<g><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5" /></g>`,
  "full-stack": html`<g><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></g>`,
  mobile: html`<g><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></g>`,
  systems: html`<g><rect x="7" y="7" width="10" height="10" rx="1.5" /><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" /></g>`,
  "web-design": html`<g><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M6.5 6.5h.01M9 6.5h.01" /></g>`,
};

// ---------- Hero background: patients (dots) routed to hospitals (hubs) ----------
function buildAssignmentArt() {
  const rand = mulberry32(2026);
  const hubs = [
    { x: 980, y: 210 }, { x: 1330, y: 160 }, { x: 1180, y: 470 }, { x: 1470, y: 600 }, { x: 900, y: 720 },
  ];
  const patients = Array.from({ length: 64 }, () => ({ x: 560 + rand() * 1020, y: 40 + rand() * 820 }));
  const links = patients.map((p, i) => {
    let best = 0, bestD = Infinity;
    hubs.forEach((h, j) => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < bestD) { bestD = d; best = j; } });
    return { i, hub: best, live: rand() < 0.18 };
  });
  return { hubs, patients, links };
}

function AssignmentArt() {
  const { hubs, patients, links } = useMemo(buildAssignmentArt, []);
  return html`
    <svg className="hero-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${links.map((l) => html`<line key=${`l${l.i}`} className=${l.live ? "route-line" : "edge"}
        x1=${patients[l.i].x} y1=${patients[l.i].y} x2=${hubs[l.hub].x} y2=${hubs[l.hub].y} />`)}
      ${patients.map((p, i) => html`<circle key=${`p${i}`} className=${links[i].live ? "route-node" : "node"} cx=${p.x} cy=${p.y} r=${links[i].live ? 4 : 3} />`)}
      ${hubs.map((h, i) => html`
        <g key=${`h${i}`} transform=${`translate(${h.x} ${h.y})`}>
          <circle className="hub-ring" r="30" />
          <circle className="hub" r="17" />
          <path className="hub-cross" d="M-7 0h14M0 -7v14" />
        </g>`)}
    </svg>`;
}

// ---------- Posters ----------
function Poster({ project, large = false }) {
  const genre = project.genres[0];
  const hue = GENRE_HUES[genre] ?? "#ffb547";
  const rand = mulberry32(hashString(project.id));
  const angle = Math.round(rand() * 360);
  const blobs = [0, 1, 2].map(() => ({ x: Math.round(rand() * 100), y: Math.round(rand() * 70), s: 40 + Math.round(rand() * 50) }));
  const style = {
    "--hue": hue,
    background: `radial-gradient(circle at ${blobs[0].x}% ${blobs[0].y}%, ${hue}55 0, transparent ${blobs[0].s}%),
                 radial-gradient(circle at ${blobs[1].x}% ${blobs[1].y}%, ${hue}30 0, transparent ${blobs[1].s}%),
                 linear-gradient(${angle}deg, #121722, #1b2231)`,
  };
  return html`
    <div className=${`poster${large ? " poster-large" : ""}${project.poster ? " has-image" : ""}`} style=${style}>
      ${project.poster
        ? html`<img className="poster-img" src=${project.poster} alt="" loading="lazy" decoding="async" />`
        : html`<svg className="poster-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">${GENRE_ICONS[genre]}</svg>`}
      <div className="poster-shade"></div>
      ${!large && html`
        <div className="poster-text">
          <span className="poster-label">${project.label}</span>
          <span className="poster-title">${project.title}</span>
        </div>`}
    </div>`;
}

// ---------- Cards and rows ----------
function Card({ project, onOpen, genreNames }) {
  return html`
    <article className="card">
      <button type="button" className="card-button" onClick=${() => onOpen(project.id)}
        aria-label=${`${project.title}: more info`}>
        <${Poster} project=${project} />
        <div className="card-preview" aria-hidden="true">
          <p className="preview-summary">${project.summary}</p>
          <div className="chips">${project.stack.slice(0, 3).map((s) => html`<span key=${s} className="chip">${s}</span>`)}</div>
          <span className="preview-more"><${InfoIcon} /> More info</span>
        </div>
      </button>
    </article>`;
}

function Row({ genre, projects, onOpen }) {
  const scroller = useRef(null);
  const scrollBy = (dir) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return html`
    <section className="row" aria-labelledby=${`row-${genre.id}`}>
      <h3 id=${`row-${genre.id}`} className="row-title">
        <span className="dot" style=${{ background: GENRE_HUES[genre.id] ?? "var(--accent)" }}></span>${genre.name}
        <span className="row-count">${projects.length}</span>
      </h3>
      <div className="row-wrap">
        <button type="button" className="row-arrow left" onClick=${() => scrollBy(-1)} aria-label=${`Scroll ${genre.name} left`}><${ChevronIcon} dir="left" /></button>
        <div className="row-scroller" ref=${scroller}>
          ${projects.map((p) => html`<${Card} key=${p.id} project=${p} onOpen=${onOpen} />`)}
        </div>
        <button type="button" className="row-arrow right" onClick=${() => scrollBy(1)} aria-label=${`Scroll ${genre.name} right`}><${ChevronIcon} dir="right" /></button>
      </div>
    </section>`;
}

function Projects({ data, onOpen }) {
  const [tab, setTab] = useState("all");
  const picks = data.topPicks ?? [];
  const byGenre = useMemo(() => {
    // Top picks lead every row and grid, in the order listed in projects.json
    const rank = (p) => (picks.includes(p.id) ? picks.indexOf(p.id) : picks.length);
    const ordered = data.projects.map((p, i) => [p, i])
      .sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([p]) => p);
    const map = { "top-picks": picks.map((id) => data.projects.find((p) => p.id === id)).filter(Boolean) };
    data.genres.forEach((g) => { map[g.id] = ordered.filter((p) => p.genres.includes(g.id)); });
    return map;
  }, [data]);
  const topRow = { id: "top-picks", name: "Top picks" };
  const active = data.genres.find((g) => g.id === tab);

  return html`
    <section className="projects" id="projects" aria-labelledby="projects-title">
      <div className="tabs-bar">
        <h2 id="projects-title" className="visually-hidden">Projects</h2>
        <div className="tabs" role="tablist" aria-label="Project genres">
          ${[{ id: "all", name: "All" }, ...data.genres].map((g) => html`
            <button key=${g.id} type="button" role="tab" aria-selected=${tab === g.id}
              className=${`tab${tab === g.id ? " active" : ""}`} onClick=${() => setTab(g.id)}>
              ${g.name}
            </button>`)}
        </div>
      </div>
      <div className="tab-panel" role="tabpanel" aria-label=${active ? active.name : "All projects"}>
        ${tab === "all"
          ? [...(byGenre["top-picks"].length ? [topRow] : []), ...data.genres].map((g) => html`<${Row} key=${g.id} genre=${g} projects=${byGenre[g.id]} onOpen=${onOpen} />`)
          : html`
            <div className="grid">
              ${byGenre[tab].map((p) => html`<${Card} key=${p.id} project=${p} onOpen=${onOpen} />`)}
            </div>`}
      </div>
    </section>`;
}

// ---------- Details modal ----------
function DetailsModal({ project, genres, onClose }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    document.body.classList.add("no-scroll");
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll("a[href], button");
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
      previous?.focus?.();
    };
  }, [onClose]);

  const genreNames = project.genres.map((id) => genres.find((g) => g.id === id)?.name).filter(Boolean);
  return html`
    <div className="modal-backdrop" onClick=${(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref=${dialogRef}>
        <button type="button" className="modal-close" onClick=${onClose} ref=${closeRef} aria-label="Close"><${CloseIcon} /></button>
        <div className="modal-art"><${Poster} project=${project} large=${true} /></div>
        <div className="modal-body">
          <p className="eyebrow">${project.label}${project.year ? ` · ${project.year}` : ""}</p>
          <h2 id="modal-title">${project.title}</h2>
          ${project.context && html`<p className="modal-context">${project.context}</p>`}
          <p className="modal-summary">${project.summary}</p>
          <div className="chips genre-chips">${genreNames.map((n) => html`<span key=${n} className="chip">${n}</span>`)}</div>

          <h3>The problem</h3>
          <p>${project.problem}</p>

          <h3>What I did</h3>
          <ul className="did-list">${project.whatIDid.map((item, i) => html`<li key=${i}>${item}</li>`)}</ul>

          <h3>Stack</h3>
          <div className="chips">${project.stack.map((s) => html`<span key=${s} className="chip">${s}</span>`)}</div>

          ${project.result && html`<${Fragment}><h3>Result</h3><p className="result">${project.result}</p></${Fragment}>`}

          <div className="actions">
            <a className="btn btn-primary" href=${project.github} target="_blank" rel="noopener"><${GitHubIcon} /> View on GitHub</a>
          </div>
        </div>
      </div>
    </div>`;
}

// ---------- Page sections ----------
function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return html`
    <header className=${`header${solid ? " solid" : ""}`}>
      <a className="wordmark" href="#top" aria-label="Manav Sharma, back to top">Manav <span>Sharma</span></a>
      <nav className="nav" aria-label="Main">
        <a className="text-link" href="#projects">Projects</a>
        <a className="text-link" href="#about">About</a>
        <a className="icon-link" href=${PROFILE.github} target="_blank" rel="noopener" aria-label="GitHub profile"><${GitHubIcon} /></a>
        <a className="icon-link" href=${PROFILE.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn profile"><${LinkedInIcon} /></a>
      </nav>
    </header>`;
}

function Hero({ project, onOpen }) {
  return html`
    <section className="hero" id="top" aria-labelledby="hero-title">
      <${AssignmentArt} />
      <div className="hero-content">
        <p className="eyebrow">Featured · ${project.label}</p>
        <h1 id="hero-title">${project.title}</h1>
        <div className="meta">
          <span>${project.year}</span>
          ${project.context && html`<span>${project.context}</span>`}
        </div>
        <p className="summary">${project.summary}</p>
        ${project.stats && html`
          <ul className="stats">
            ${project.stats.map((s) => html`<li key=${s.label}><strong>${s.value}</strong><span>${s.label}</span></li>`)}
          </ul>`}
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick=${() => onOpen(project.id)}><${InfoIcon} /> More info</button>
          <a className="btn btn-secondary" href=${project.github} target="_blank" rel="noopener"><${GitHubIcon} /> View code</a>
        </div>
      </div>
    </section>`;
}

function About() {
  return html`
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="about-inner">
        <h2 id="about-title">About me</h2>
        ${PROFILE.about.map((p, i) => html`<p key=${i}>${p}</p>`)}
        <div className="actions about-links">
          <a className="btn btn-primary" href=${PROFILE.linkedin} target="_blank" rel="noopener"><${LinkedInIcon} /> LinkedIn</a>
          <a className="btn btn-secondary" href=${PROFILE.github} target="_blank" rel="noopener"><${GitHubIcon} /> GitHub</a>
          <a className="btn btn-secondary" href=${PROFILE.cv} target="_blank" rel="noopener"><${FileIcon} /> CV (PDF)</a>
        </div>
      </div>
    </section>`;
}

// ---------- Visitor stats ----------
// Sends an event to GoatCounter (loaded in index.html). If its script hasn't
// loaded yet, retry briefly; if it's blocked (e.g. an ad blocker), do nothing.
function track(path, title, tries = 10) {
  const gc = window.goatcounter;
  if (gc && typeof gc.count === "function") {
    gc.count({ path, title, event: true });
  } else if (tries > 0) {
    setTimeout(() => track(path, title, tries - 1), 500);
  }
}

// Name an outbound link click: GitHub repo or profile, LinkedIn, or the CV.
function linkEvent(href) {
  let url;
  try { url = new URL(href, window.location.href); } catch { return null; }
  if (url.pathname.toLowerCase().endsWith(".pdf")) return ["download/cv", "CV download"];
  if (url.hostname.endsWith("linkedin.com")) return ["click/linkedin", "LinkedIn"];
  if (url.hostname === "github.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    return parts.length >= 2
      ? [`click/github/${parts[1]}`, `GitHub: ${parts[1]}`]
      : ["click/github/profile", "GitHub profile"];
  }
  return null;
}

// ---------- App ----------
const projectIdFromHash = () => {
  const m = window.location.hash.match(/^#project\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
};

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(projectIdFromHash);

  useEffect(() => {
    fetch("projects.json")
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  // Each project has a shareable link: #project/<id>.
  useEffect(() => {
    const onHash = () => setOpenId(projectIdFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  // Stats: count every opened project (a card click or a shared #project link).
  useEffect(() => {
    if (!data || !openId) return;
    const p = data.projects.find((x) => x.id === openId);
    if (p) track(`project/${p.id}`, `Opened: ${p.title}`);
  }, [data, openId]);

  // Stats: count clicks on GitHub, LinkedIn and CV links anywhere on the page.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      const ev = a && linkEvent(a.getAttribute("href"));
      if (ev) track(ev[0], ev[1]);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const open = useCallback((id) => { window.location.hash = `project/${encodeURIComponent(id)}`; }, []);
  const close = useCallback(() => {
    history.pushState("", document.title, window.location.pathname + window.location.search);
    setOpenId(null);
  }, []);

  if (error) return html`<p className="boot">Couldn't load projects.json (${error}).</p>`;
  if (!data) return html`<p className="boot">Loading…</p>`;

  const featured = data.projects.find((p) => p.featured) ?? data.projects[0];
  const openProject = openId ? data.projects.find((p) => p.id === openId) : null;

  return html`
    <${Header} />
    <main>
      <${Hero} project=${featured} onOpen=${open} />
      <${Projects} data=${data} onOpen=${open} />
      <${About} />
    </main>
    <footer className="footer">
      <span>© ${new Date().getFullYear()} ${PROFILE.name}</span>
      <span>Built with React · Hosted on GitHub Pages</span>
    </footer>
    ${openProject && html`<${DetailsModal} project=${openProject} genres=${data.genres} onClose=${close} />`}`;
}

createRoot(document.getElementById("root")).render(html`<${App} />`);
