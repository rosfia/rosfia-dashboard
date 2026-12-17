import { ArrowUpRight, CalendarDays, ChevronLeft, FileText, FolderKanban, LayoutDashboard, LifeBuoy, Settings2, Sparkles, Wallet, X } from "lucide-react"

type Item = { label: string; icon: typeof LayoutDashboard; count?: string }

export function DashboardSidebar({ active, items, onSelect, mobileOpen, onClose }: { active: string; items: Item[]; onSelect: (label: string) => void; mobileOpen: boolean; onClose: () => void }) {
  const secondary = [
    { label: "Growth & visibility", icon: Sparkles },
    { label: "Studio playbook", icon: FileText },
  ]
  return <>
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`dashboard-sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand-row"><div className="brand-mark">r<span>.</span></div><div className="brand-copy"><strong>rofsia</strong><small>INTERIORS · DHAKA</small></div><button className="sidebar-close" aria-label="Close navigation" onClick={onClose}><X size={18} /></button></div>
      <button className="workspace-card" onClick={() => onSelect("Overview")}><span className="workspace-avatar">R</span><span className="workspace-copy"><strong>Rofsia Studio</strong><small>Owner workspace</small></span><ChevronLeft className="workspace-chevron" size={15} /></button>
      <div className="nav-section-label">WORKSPACE</div>
      <nav aria-label="Studio workspace">{items.map(({ label, icon: Icon, count }) => <button key={label} className={`nav-link ${active === label ? "active" : ""}`} onClick={() => onSelect(label)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{count && <span className="nav-count">{count}</span>}</button>)}</nav>
      <div className="nav-section-label secondary-label">YOUR BUSINESS</div>
      <nav aria-label="Business tools">{secondary.map(({ label, icon: Icon }) => <button key={label} className={`nav-link ${active === label ? "active" : ""}`} onClick={() => onSelect(label)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span></button>)}</nav>
      <div className="sidebar-spacer" />
      <section className="capacity-card"><div className="capacity-heading"><span>STUDIO CAPACITY</span><ArrowUpRight size={14} /></div><div className="capacity-value">78<span>%</span></div><div className="capacity-track"><span /></div><p>Healthy load · 2 project slots open</p></section>
      <div className="sidebar-bottom"><button className="nav-link" onClick={() => onSelect("Settings")}><Settings2 size={17} /><span>Settings</span></button><button className="nav-link" onClick={() => onSelect("Help & support")}><LifeBuoy size={17} /><span>Help & support</span></button><div className="sidebar-user"><span className="owner-avatar">RS</span><span><strong>Rofsia Studio</strong><small>Studio owner</small></span><button className="user-menu" aria-label="Open account menu"><span>•••</span></button></div></div>
      <button className="collapse-button" aria-label="Collapse sidebar"><ChevronLeft size={14} /></button>
    </aside>
  </>
}
