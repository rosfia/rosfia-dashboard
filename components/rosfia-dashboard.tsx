"use client"

import { useMemo, useState } from "react"
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Command,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Wallet,
  X,
} from "lucide-react"
import { DashboardSidebar } from "./rosfia-sidebar"
import { OverviewPanel } from "./rosfia-overview"

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Projects", icon: FolderKanban, count: "08" },
  { label: "Leads & clients", icon: Sparkles, count: "12" },
  { label: "Studio finances", icon: Wallet },
  { label: "Calendar", icon: CalendarDays },
]

export function RosfiaDashboard() {
  const [active, setActive] = useState("Overview")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [showNewProject, setShowNewProject] = useState(false)
  const [projectName, setProjectName] = useState("")
  const [notice, setNotice] = useState("")
  const [projects, setProjects] = useState([
    { name: "Gulshan residence", type: "FULL HOME · 2,450 SQ FT", stage: "On site", tone: "green", progress: 72, due: "18 Dec", image: "/rofsia-living-room.png" },
    { name: "The Cedar House", type: "LIVING + DINING · 1,800 SQ FT", stage: "Design review", tone: "sand", progress: 48, due: "22 Dec", image: "" },
    { name: "Banani apartment", type: "KITCHEN · 640 SQ FT", stage: "Procurement", tone: "blue", progress: 86, due: "29 Dec", image: "" },
  ])
  const filteredProjects = useMemo(() => projects.filter((project) => `${project.name} ${project.type} ${project.stage}`.toLowerCase().includes(query.toLowerCase())), [projects, query])

  function createProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = projectName.trim()
    if (!trimmed) return
    setProjects((current) => [{ name: trimmed, type: "NEW PROJECT · SCOPE TO DEFINE", stage: "Briefing", tone: "sand", progress: 8, due: "TBC", image: "" }, ...current])
    setProjectName("")
    setShowNewProject(false)
    setActive("Projects")
    setNotice(`${trimmed} added to your project list`)
    window.setTimeout(() => setNotice(""), 3600)
  }

  return (
    <div className="dashboard-frame">
      <DashboardSidebar active={active} items={navItems} onSelect={(label) => { setActive(label); setMobileOpen(false) }} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="dashboard-main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /></button>
            <span className="breadcrumb-muted">Studio</span><span className="breadcrumb-slash">/</span><span>{active}</span>
          </div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" aria-label="Search projects" /><kbd><Command size={11} /> K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice("You’re all caught up. No new studio updates.")}><Bell size={18} /><span className="notification-dot" /></button>
            <span className="topbar-divider" />
            <button className="profile-switch" onClick={() => setNotice("Workspace: Rofsia Interiors · Owner view")}><span className="avatar">R</span><span className="profile-name">Rofsia Interiors</span><ChevronDown size={14} /></button>
          </div>
        </header>

        {active === "Overview" ? (
          <OverviewPanel onNewProject={() => setShowNewProject(true)} projects={filteredProjects} query={query} totalProjects={projects.length} />
        ) : (
          <section className="module-panel">
            <div className="eyebrow"><span className="eyebrow-dot" /> STUDIO OPERATIONS</div>
            <div className="module-heading-row"><div><h1>{active}</h1><p className="page-subtitle">A clear view of the work, people, and decisions behind every beautiful space.</p></div><button className="primary-button" onClick={() => active === "Projects" ? setShowNewProject(true) : setNotice(`${active} workspace is ready to configure.`)}><Plus size={16} /> {active === "Projects" ? "New project" : `Add ${active === "Calendar" ? "event" : "record"}`}</button></div>
            {active === "Projects" ? <div className="project-list-expanded">{filteredProjects.map((project) => <article className="expanded-project" key={project.name}><div className={`project-thumbnail ${project.tone}`}>{project.image ? <img src={project.image} alt="Interior concept for Gulshan residence" /> : <span>{project.name.split(" ").map((part) => part[0]).join("").slice(0,2)}</span>}</div><div className="expanded-project-info"><strong>{project.name}</strong><span>{project.type}</span></div><span className={`status-pill ${project.tone}`}>{project.stage}</span><div className="expanded-progress"><div className="progress-track"><span style={{ width: `${project.progress}%` }} /></div><small>{project.progress}%</small></div><span className="due-label">Due {project.due}</span></article>)}</div> : <div className="module-empty"><div className="empty-icon"><Settings2 size={22} /></div><h2>Your {active.toLowerCase()} hub</h2><p>Bring this part of your studio into focus. Your owner-ready workspace keeps the next action, project context, and business health together.</p><button className="text-action" onClick={() => setActive("Overview")}>Back to overview <ArrowRight size={15} /></button></div>}
          </section>
        )}
      </main>

      {notice && <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={14} /></button></div>}
      {showNewProject && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowNewProject(false) }}><section className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"><div className="modal-top"><span className="modal-icon"><Plus size={19} /></span><button className="icon-button" onClick={() => setShowNewProject(false)} aria-label="Close"><X size={18} /></button></div><p className="eyebrow modal-eyebrow">NEW STUDIO PROJECT</p><h2 id="project-modal-title">Start with a space.</h2><p className="modal-copy">Create a project shell now. Add the brief, budget, and timeline as they take shape.</p><form onSubmit={createProject}><label htmlFor="project-name">Project name</label><input id="project-name" autoFocus value={projectName} onChange={(event) => setProjectName(event.target.value)} placeholder="e.g. Dhanmondi family home" required maxLength={70} /><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowNewProject(false)}>Cancel</button><button className="primary-button" type="submit"><Plus size={15} /> Create project</button></div></form></section></div>}
      <button className="help-button" aria-label="Help and support" onClick={() => setNotice("Studio help · Reach your workspace admin for support.")}><CircleHelp size={18} /></button>
    </div>
  )
}
