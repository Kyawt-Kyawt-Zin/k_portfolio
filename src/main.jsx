import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, Code2, ExternalLink, Github, Linkedin, Mail, MapPin, Menu, Search, Terminal, X } from 'lucide-react';
import { profile, projects, filterProjects } from '../shared/content.js';
import { cv } from '../shared/cv.js';
import './styles.css';

const emailLink = `mailto:${profile.email}`;
const external = { target: '_blank', rel: 'noopener noreferrer' };

function ProjectArt({ project, large = false }) {
  if (project.preview) {
    return <div className={`project-art project-preview preview-${project.theme} ${large ? 'art-large' : ''}`} aria-hidden="true">
      <div className="preview-brand">
        <img className={`preview-logo ${project.theme === 'gold' ? 'preview-emblem' : ''}`} src={project.preview.logo} alt="" loading="lazy" decoding="async"/>
        {project.theme === 'gold' && <span className="preview-wordmark">Golden Loom<br/>Myanmar</span>}
        <span className="preview-number">0{projects.indexOf(project) + 1}</span>
      </div>
      <div className="preview-window"><div className="preview-browser"><span/><span/><span/><small>{project.preview.label}</small></div><img className="preview-screen" src={project.preview.image} alt="" width="1200" height="750" loading="lazy" decoding="async"/></div>
      <span className="preview-caption">{project.preview.caption}</span>
    </div>;
  }
  return <div className={`project-art art-${project.theme} ${large ? 'art-large' : ''}`} aria-hidden="true">
    <div className="art-caption"><span>{project.kind}</span><span>0{projects.indexOf(project) + 1} / K.</span></div>
    {project.theme === 'coffee' ? <div className="small-art"><span className="coffee-steam">≈</span><strong>Serene Sips<span>A moment, just for you.</span></strong><div className="coffee-cup"/></div>
      : project.theme === 'academy' ? <div className="small-art academy-art"><Code2 size={40}/><strong>CreaNova<span>Learn. Create. Grow.</span></strong><div className="academy-dots"/></div>
      : <div className="small-art portfolio-art"><span className="code-symbol">&lt;K /&gt;</span><strong>Ideas into<br/>interfaces.</strong><span className="portfolio-art-foot">REACT / TAILWIND / NODE.JS</span></div>}
    <span className="art-note">Project identity illustration</span>
  </div>;
}

function ProjectCard({ project, index }) {
  return <article className="project-card group">
    <a href={`#project/${project.id}`} className="art-link" tabIndex={-1} aria-hidden="true"><ProjectArt project={project}/><span className="art-link-arrow"><ArrowUpRight size={22}/></span></a>
    <div className="flex items-center justify-between mt-6 gap-3"><span className="eyebrow">{String(index + 1).padStart(2, '0')} / {project.category}</span><span className="project-status"><i className={project.status === 'In development' ? 'pending' : ''}/>{project.status}</span></div>
    <h3><a href={`#project/${project.id}`}>{project.title}<ArrowUpRight size={23}/></a></h3>
    <p className="muted text-sm leading-7">{project.summary}</p>
    <div className="flex flex-wrap gap-2 mt-5">{project.stack.map(item => <span className="tag" key={item}>{item}</span>)}</div>
  </article>;
}

function ProjectDialog({ project, onClose }) {
  const ref = useRef(null);
  useEffect(() => { if (project && !ref.current.open) ref.current.showModal(); }, [project]);
  return <dialog ref={ref} className="project-dialog" onClose={onClose} onClick={event => { if (event.target === event.currentTarget) ref.current.close(); }} aria-labelledby="project-title">
    {project && <><button className="dialog-close icon-button" onClick={() => ref.current.close()} aria-label="Close project details"><X/></button>
      <ProjectArt project={project} large/>
      <div className="dialog-body"><span className="eyebrow">{project.kind} / {project.status}</span><h2 id="project-title">{project.title}</h2><p className="muted leading-8">{project.description}</p>
        <div className="flex flex-wrap gap-2 my-6">{project.stack.map(item => <span key={item} className="tag">{item}</span>)}</div>
        <div className="flex flex-wrap gap-3 mb-10">{project.live && <a className="button button-primary" href={project.live} {...external}>Visit live demo <ExternalLink size={16}/></a>}{project.repo && <a className="button button-secondary" href={project.repo} {...external}><Github size={17}/> View source</a>}</div>
        <div className="case-grid"><div><h3>The challenge</h3><p>{project.challenge}</p></div><div><h3>The approach</h3><p>{project.approach}</p></div></div>
        <h3 className="case-heading">Inside the project</h3><ul className="feature-list">{project.features.map(item => <li key={item}><Check size={16}/>{item}</li>)}</ul>
        <h3 className="case-heading">What I’m learning</h3><p className="muted leading-8">{project.learning}</p>
        {project.resources && <div className="flex flex-wrap gap-5 mt-7">{project.resources.map(item => <a className="text-link" key={item.url} href={item.url} {...external}>{item.label}<ArrowUpRight size={16}/></a>)}</div>}
      </div></>}
  </dialog>;
}

function Contact() {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  useEffect(() => { const controller = new AbortController(); fetch('/api/health', { signal: controller.signal }).then(r => r.ok ? r.json() : null).then(data => setEnabled(Boolean(data?.contactEnabled))).catch(() => {}); return () => controller.abort(); }, []);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!enabled) {
      const body = `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`;
      window.location.href = `${emailLink}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
      setStatus({ type: '', text: 'Your email app will open with this draft. Please send it from there, or use the direct email link.' });
      return;
    }
    setStatus({ type: 'sending', text: 'Sending your message…' });
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(20000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Please try the direct email link.');
      setStatus({ type: 'success', text: result.message }); form.reset();
    } catch (error) { setStatus({ type: 'error', text: error.name === 'TimeoutError' ? 'The request timed out. Please email me directly.' : error.message }); }
  }
  return <section id="contact" className="section contact-section"><div className="section-label"><span>04 / CONTACT</span><span>GOOD WORK STARTS WITH A CONVERSATION</span></div>
    <div className="grid lg:grid-cols-2 gap-14 lg:gap-24"><div><span className="availability"><i/> Open to opportunities</span><h2 className="contact-title">Have something<br/>in mind?<br/><span>Let’s build it.</span></h2><p className="muted leading-8 max-w-md">A role, a project, or an idea worth exploring. I’d love to hear what you’re working on.</p><a className="email-link" href={emailLink}>{profile.email}<ArrowUpRight size={23}/></a><a className="phone-link" href={`tel:${profile.phone}`}>Call +971 50 256 0924<ArrowUpRight size={16}/></a><div className="flex gap-6 mt-8"><a className="text-link" href={profile.github} {...external}><Github size={18}/>GitHub<ArrowUpRight size={15}/></a><a className="text-link" href={profile.linkedin} {...external}><Linkedin size={18}/>LinkedIn<ArrowUpRight size={15}/></a></div></div>
      <form className="contact-form" onSubmit={submit}><h3>Say hello.</h3><p className="muted text-sm mb-7">{enabled ? 'Tell me a little about your opportunity.' : 'Write a message and open it in your email app.'}</p>
        <div className="grid sm:grid-cols-2 gap-5"><label>Your name<input name="name" placeholder="How should I call you?" required minLength={2} maxLength={100} autoComplete="name"/></label><label>Email address<input type="email" name="email" placeholder="you@company.com" required maxLength={254} autoComplete="email"/></label></div>
        <label className="mt-5">What’s this about?<select name="subject" defaultValue="" required><option value="" disabled>Select an inquiry type</option>{['Full-time role', 'Freelance project', 'Collaboration', 'General inquiry'].map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="mt-5">Your message<textarea name="message" placeholder="A little about your project or opportunity…" required minLength={20} maxLength={4000} rows={4}/></label>
        <label className="honeypot" aria-hidden="true">Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label>
        <p role="status" aria-live="polite" className={`form-status status-${status.type}`}>{status.text}</p>
        <button disabled={status.type === 'sending'} className="button button-primary w-full" type="submit">{status.type === 'sending' ? 'Sending…' : enabled ? 'Send message' : 'Open email draft'}{enabled ? <ArrowUpRight size={18}/> : <Mail size={18}/>}</button>
        <p className="muted text-xs mt-4 leading-6">Your details are used only to respond to your inquiry.</p>
      </form></div>
  </section>;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [category, setCategory] = useState('All projects');
  const [query, setQuery] = useState('');
  const [activeProject, setActiveProject] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const shownProjects = filterProjects(projects, category, query);
  useEffect(() => {
    function updateHash() {
      const id = window.location.hash.startsWith('#project/') ? window.location.hash.slice(9) : null;
      setActiveProject(projects.find(p => p.id === id) || null); setMenuOpen(false);
    }
    updateHash(); window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, []);
  useEffect(() => { document.title = activeProject ? `${activeProject.title} — Kyawt Kyawt Zin` : 'Kyawt Kyawt Zin — Full-Stack Developer'; }, [activeProject]);
  useEffect(() => { const close = e => { if (e.key === 'Escape') setMenuOpen(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, []);
  async function copyEmail() { try { await navigator.clipboard.writeText(profile.email); setCopied(true); setCopyError(false); window.setTimeout(() => setCopied(false), 2000); } catch { setCopyError(true); } }
  return <><a href="#main" className="skip-link">Skip to content</a><header className="site-header"><div className="page-shell flex justify-between items-center"><a className="brand" href="#home" aria-label="Kyawt home">K<span>.</span><span className="brand-name">KYAWT KYAWT ZIN</span></a><button className="icon-button mobile-toggle" aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button><nav id="main-navigation" aria-label="Main navigation" className={menuOpen ? 'navigation is-open' : 'navigation'}><a href="#work" onClick={() => setMenuOpen(false)}>Work</a><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#journey" onClick={() => setMenuOpen(false)}>Journey</a><a href="/resume.html" {...external}>Résumé<ArrowUpRight size={13}/></a><a className="nav-contact" href="#contact" onClick={() => setMenuOpen(false)}>Let’s talk<ArrowUpRight size={16}/></a></nav></div></header>
    <main id="main" className="page-shell"><section className="hero" id="home"><div className="hero-top"><span className="availability"><i/> Open to developer opportunities</span><span className="location"><MapPin size={13}/> BASED IN DUBAI, UAE</span></div><div className="hero-grid"><div className="hero-copy"><p className="intro">HELLO, I’M KYAWT <span>↗</span></p><h1>Thoughtful code.<br/><span>Meaningful</span><br/>experiences<span className="title-dot">.</span></h1><p className="hero-description">A full-stack web developer turning ideas into useful digital experiences — from the first interface to the logic behind it.</p><div className="hero-actions"><a className="button button-primary" href="#work">Explore my work<ArrowDownRight size={19}/></a><a className="text-link" href="/resume.html" {...external}>View résumé<ArrowUpRight size={17}/></a></div></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="orbit-coordinate coord-one">DESIGN / DEVELOP / REFINE</span><div className="portrait-frame"><img src="/images/kyawt-portrait-640.webp" srcSet="/images/kyawt-portrait-400.webp 400w, /images/kyawt-portrait-640.webp 640w, /images/kyawt-portrait-960.webp 960w" sizes="(max-width: 520px) 225px, (max-width: 800px) 260px, (max-width: 1100px) 230px, 282px" alt="Portrait of Kyawt Kyawt Zin" width="1000" height="1573" fetchPriority="high" decoding="async"/><div className="portrait-caption"><span>THE PERSON BEHIND THE CODE</span><span>K.</span></div></div><div className="terminal-card"><div><span className="terminal-dot"/><span>currently_building.js</span><Terminal size={13}/></div><code><span>const</span> developer = &#123;<br/>&nbsp; curiosity: <em>"always on"</em>,<br/>&nbsp; focus: <em>"full-stack web"</em><br/>&#125;;</code></div><span className="visual-cross">+</span></div></div><div className="hero-bottom"><span>FROM INTERFACE TO API</span><div>React<span>/</span>Node.js<span>/</span>Express<span>/</span>MySQL</div><a href="#work" aria-label="Scroll to projects"><ArrowDown size={18}/></a></div></section>

    <section id="work" className="section work-section"><div className="section-label"><span>01 / SELECTED WORK</span><span>IDEAS, BUILT INTO SOMETHING REAL</span></div><div className="section-heading"><div><h2>Built with purpose<span>.</span></h2><p className="muted mt-4">A collection of full-stack applications and frontend explorations.</p></div><span className="collection-count">{String(projects.length).padStart(2, '0')} PROJECTS & COUNTING<ArrowDownRight size={22}/></span></div><div className="project-toolbar"><div className="filter-group" role="group" aria-label="Filter projects by category">{['All projects', 'Full-stack', 'Frontend'].map(item => <button aria-pressed={category === item} className={category === item ? 'filter active' : 'filter'} key={item} onClick={() => setCategory(item)}>{item}{item === 'All projects' && <span>{projects.length}</span>}</button>)}</div><label className="search-field"><Search size={16}/><span className="sr-only">Search projects</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a project or technology"/>{query && <button onClick={() => setQuery('')} aria-label="Clear project search"><X size={15}/></button>}</label></div><p className="sr-only" role="status">{shownProjects.length} projects found</p><div className="project-grid">{shownProjects.map(project => <ProjectCard key={project.id} project={project} index={projects.indexOf(project)}/>)}</div>{shownProjects.length === 0 && <div className="empty-state"><Search size={28}/><h3>No projects found</h3><p>Try another keyword or explore all projects.</p><button className="button button-secondary mt-5" onClick={() => { setCategory('All projects'); setQuery(''); }}>Reset filters</button></div>}</section>

    <section id="about" className="section about-section">
      <div className="section-label"><span>02 / A LITTLE ABOUT ME</span><span>CUSTOMER FOCUS. A BUILDER’S MINDSET.</span></div>
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-24">
        <div><h2>More than<br/>what’s on<br/><span>the screen.</span></h2><div className="about-location"><MapPin size={17}/><span>Dubai, UAE<br/><small>Originally from Myanmar</small></span><span className="location-mark">25°N<br/>55°E</span></div></div>
        <div className="about-copy">
          <p>I’m Kyawt Kyawt Zin, a Computer Science graduate (B.C.Sc Hons) based in Dubai, transitioning into software development.</p>
          <p>I build full-stack web applications with React, Node.js, Express and MySQL. My background in retail management and teaching brings customer focus, communication and practical problem-solving to the way I work.</p>
          <p>I’m open to junior developer and internship roles — on-site, hybrid or remote in Dubai. I’m currently learning Python and continuing to grow through hands-on projects.</p>
          <button className="text-link mt-5" onClick={copyEmail}>{copied ? <Check size={17}/> : <Mail size={17}/>}<span aria-live="polite">{copied ? 'Email copied' : 'Copy my email'}</span><ArrowUpRight size={15}/></button>
          {copyError && <p role="status" className="text-sm mt-3">Copy is unavailable. Email: <a href={emailLink}>{profile.email}</a></p>}
        </div>
      </div>
      <div className="skills-grid">{cv.toolkit.map(group => <div className="skill-column" key={group.title}><span className="eyebrow">{group.number} / TOOLKIT</span><h3>{group.title}</h3><p className="muted text-sm mb-5">{group.text}</p><div className="flex flex-wrap gap-2">{group.skills.map(skill => <span className="tag" key={skill}>{skill}</span>)}</div></div>)}</div>
    </section>

    <section id="journey" className="section journey-section">
      <div className="section-label"><span>03 / THE JOURNEY</span><span>EXPERIENCE TO BUILD ON</span></div>
      <div className="grid lg:grid-cols-[.8fr_1.2fr] gap-12 lg:gap-24">
        <div><h2>People.<br/>Practice.<br/><span>A new chapter.</span></h2><p className="muted leading-8 mt-7 max-w-sm">From retail management and teaching to software development — bringing a practical understanding of people and their needs.</p><a href="/resume.html" {...external} className="text-link mt-7">View my résumé<ArrowUpRight size={17}/></a></div>
        <div className="timeline">
          {cv.experience.map(role => <article key={role.title}><span className="eyebrow">{role.dates} / EXPERIENCE</span><h3>{role.title}</h3><span className="timeline-org">{role.organization}</span><p>{role.description}</p></article>)}
          <article><span className="eyebrow">{cv.educationDates} / EDUCATION</span><h3>{cv.degree}</h3><span className="timeline-org">{cv.university}</span><p>{cv.graduationStatement}</p></article>
          <article><span className="eyebrow">LANGUAGES</span><h3>Connecting with people</h3><ul>{cv.languages.map(language => <li key={language.name}>{language.name} — {language.level}</li>)}</ul></article>
        </div>
      </div>
    </section>
    <Contact/>
    <footer className="footer"><a className="brand" href="#home" aria-label="Back to top">K<span>.</span></a><span>© {new Date().getFullYear()} Kyawt Kyawt Zin</span><span className="footer-credit">Built with React, Tailwind & a little curiosity.</span><a href="#home" className="text-link">Back to top<ArrowUpRight size={16}/></a></footer></main>
    {activeProject && <ProjectDialog project={activeProject} onClose={() => { if (window.location.hash.startsWith('#project/')) window.location.hash = 'work'; setActiveProject(null); }}/>}</>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
