import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CalendarDays, Clock3, Pencil, Tag, Trash2, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteIncident, getIncident } from '../api/incidents.js';
import PriorityBadge from '../components/PriorityBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorState, LoadingState } from '../components/PageState.jsx';
import { formatDate, personLabel, shortId } from '../utils/incidents.js';

function PersonCard({ label, person }) {
  const name = personLabel(person);
  const email = typeof person === 'object' ? person?.email : undefined;
  return <div className="detail-person"><span className="detail-person-avatar">{name === 'Unassigned' ? '—' : name.slice(0, 1).toUpperCase()}</span><div><small>{label}</small><strong>{name}</strong><span>{email || (name === 'Unassigned' ? 'No owner assigned' : 'User record')}</span></div></div>;
}

export default function IncidentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const incidentQuery = useQuery({ queryKey: ['incident', id], queryFn: ({ signal }) => getIncident(id, signal) });
  const remove = useMutation({
    mutationFn: () => deleteIncident(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['incidents'] }),
        queryClient.invalidateQueries({ queryKey: ['incident-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['incident-analytics'] }),
      ]);
      navigate('/incidents', { replace: true });
    },
  });

  if (incidentQuery.isPending) return <LoadingState label="Loading incident details…" />;
  if (incidentQuery.isError) return <div className="detail-error"><Link to="/incidents" className="back-link"><ArrowLeft size={16} /> Back to incidents</Link><ErrorState error={incidentQuery.error} onRetry={() => incidentQuery.refetch()} /></div>;

  const incident = incidentQuery.data;
  function confirmDelete() {
    if (window.confirm(`Delete “${incident.title}”? This action cannot be undone.`)) remove.mutate();
  }

  return (
    <div className="details-page">
      <Link to="/incidents" className="back-link"><ArrowLeft size={16} /> All incidents</Link>
      {remove.isError && <div className="inline-error" role="alert">Could not delete this incident: {remove.error.message}</div>}
      <section className="panel detail-hero">
        <div className="detail-hero-top"><span className="incident-reference">{shortId(incident._id)}</span><div className="detail-actions"><Link className="button button-secondary button-small" to={`/incidents/${incident._id}/edit`}><Pencil size={15} /> Edit incident</Link><button className="button button-danger button-small" onClick={confirmDelete} disabled={remove.isPending}><Trash2 size={15} /> {remove.isPending ? 'Deleting…' : 'Delete'}</button></div></div>
        <h2>{incident.title}</h2>
        <div className="detail-badges"><StatusBadge status={incident.status} /><PriorityBadge priority={incident.priority} /><span className="category-chip"><Tag size={13} />{incident.category}</span></div>
        <div className="detail-description">{incident.description}</div>
      </section>
      <div className="detail-grid">
        <section className="panel detail-metadata"><div className="panel-heading"><div><h2>Ownership</h2><p>People connected to this incident</p></div></div><div className="people-stack"><PersonCard label="REPORTED BY" person={incident.reporter} /><PersonCard label="ASSIGNED TO" person={incident.assignedUser} /></div></section>
        <section className="panel detail-metadata"><div className="panel-heading"><div><h2>Record details</h2><p>Incident lifecycle timestamps</p></div></div><div className="record-facts"><div><span><CalendarDays size={15} /> Created</span><strong>{formatDate(incident.createdAt, { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</strong></div><div><span><Clock3 size={15} /> Last updated</span><strong>{formatDate(incident.updatedAt, { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</strong></div><div><span><UserRound size={15} /> Record ID</span><strong className="record-id">{incident._id}</strong></div></div></section>
      </div>
    </div>
  );
}
