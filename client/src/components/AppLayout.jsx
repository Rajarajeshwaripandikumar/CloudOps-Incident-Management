import { useState } from 'react';
import { Activity, Bell, ChevronDown, CircleHelp, LayoutDashboard, ListFilter, Menu, Plus, X } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/incidents', label: 'Incidents', icon: ListFilter },
];

function pageHeading(pathname) {
  if (pathname === '/') return ['Overview', 'Your incident operations at a glance'];
  if (pathname === '/incidents') return ['Incidents', 'Review, search, and manage incidents'];
  if (pathname === '/incidents/new') return ['New incident', 'Capture the details and route the work'];
  if (pathname.endsWith('/edit')) return ['Edit incident', 'Update incident details and ownership'];
  if (pathname.startsWith('/incidents/')) return ['Incident details', 'Review the incident record and its current state'];
  return ['CloudOps', 'Incident operations workspace'];
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const [title, subtitle] = pageHeading(location.pathname);

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Activity size={21} strokeWidth={2.5} /></div>
          <div className="brand-name">Cloud<span>Ops</span><small>INCIDENT COMMAND</small></div>
          <button className="icon-button sidebar-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={19} /></button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-icon">F</div>
          <div className="workspace-copy"><span>Workspace</span><strong>Frigga Cloud Labs</strong></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
              {label === 'Incidents' && <span className="nav-live-dot" aria-hidden="true" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note"><div className="note-icon"><CircleHelp size={16} /></div><div><strong>Need a hand?</strong><span>Incident workflows are ready.</span></div></div>
          <div className="sidebar-profile"><div className="profile-avatar">CO</div><div className="profile-copy"><strong>CloudOps team</strong><span>Operations workspace</span></div><ChevronDown size={15} className="muted-icon" /></div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-heading">
            <button className="icon-button menu-toggle" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
            <div><p className="breadcrumb">WORKSPACE <span>/</span> {title.toUpperCase()}</p><h1>{title}</h1></div>
          </div>
          <div className="topbar-actions">
            <span className="system-status"><i /> API workspace</span>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <NavLink className="button button-primary topbar-create" to="/incidents/new"><Plus size={17} /> New incident</NavLink>
          </div>
        </header>
        <main className="page-content" aria-label={subtitle}><Outlet /></main>
      </div>
    </div>
  );
}
