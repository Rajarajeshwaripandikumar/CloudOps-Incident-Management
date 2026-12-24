import IncidentListPanel from '../components/IncidentListPanel.jsx';

export default function IncidentsPage() {
  return <div className="incidents-page"><div className="page-intro"><div><p className="eyebrow-light">INCIDENT WORKSPACE</p><h2>Every incident, in one place</h2><p>Filter, search, and sort the work that keeps your services reliable.</p></div><span className="data-source-note">CloudOps API v1</span></div><IncidentListPanel /></div>;
}
