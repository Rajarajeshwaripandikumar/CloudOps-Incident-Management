import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, CircleDot, Clock3, Sparkles, XCircle } from 'lucide-react';
import IncidentCharts from '../components/IncidentCharts.jsx';
import IncidentListPanel from '../components/IncidentListPanel.jsx';
import StatCard from '../components/StatCard.jsx';
import { getIncidentStats } from '../api/incidents.js';

const cards = [
  { status: 'Open', label: 'Open incidents', description: 'Awaiting response', icon: CircleDot, tone: 'blue' },
  { status: 'In Progress', label: 'In progress', description: 'Currently being worked', icon: Clock3, tone: 'amber' },
  { status: 'Resolved', label: 'Resolved', description: 'Issue addressed', icon: CheckCircle2, tone: 'green' },
  { status: 'Closed', label: 'Closed', description: 'Work completed', icon: XCircle, tone: 'slate' },
];

export default function DashboardPage() {
  const stats = useQuery({ queryKey: ['incident-stats'], queryFn: ({ signal }) => getIncidentStats(signal) });
  return (
    <div className="dashboard-page">
      <section className="welcome-row"><div><p className="eyebrow-light">OPERATIONS OVERVIEW</p><h2>Good day, team <Sparkles size={17} /></h2><p>Here’s what’s happening across your incident queue.</p></div><div className="live-pill"><i /> API-backed workspace</div></section>
      {stats.isError && <div className="inline-error" role="alert">Status counts are unavailable: {stats.error.message} <button onClick={() => stats.refetch()}>Retry</button></div>}
      <section className="stats-grid" aria-label="Incident counts by status">
        {cards.map((card) => <StatCard key={card.status} {...card} value={stats.data?.[card.status]} loading={stats.isPending} />)}
      </section>
      <IncidentCharts />
      <IncidentListPanel compact />
    </div>
  );
}
