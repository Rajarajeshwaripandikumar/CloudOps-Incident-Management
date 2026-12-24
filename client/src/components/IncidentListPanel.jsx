import { useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowDownUp, ChevronLeft, ChevronRight, Search, SlidersHorizontal, Plus } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { getIncidents } from '../api/incidents.js';
import { EmptyState, ErrorState, LoadingState } from './PageState.jsx';
import PriorityBadge from './PriorityBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatDate, personLabel, shortId } from '../utils/incidents.js';

const sortOptions = [
  ['createdAt:desc', 'Newest first'],
  ['createdAt:asc', 'Oldest first'],
  ['updatedAt:desc', 'Recently updated'],
  ['priority:desc', 'Priority'],
  ['title:asc', 'Title A–Z'],
];

function IncidentRows({ incidents }) {
  return incidents.map((incident) => (
    <tr key={incident._id}>
      <td><Link className="incident-title-link" to={`/incidents/${incident._id}`}><strong>{incident.title}</strong><span>{shortId(incident._id)}</span></Link></td>
      <td><StatusBadge status={incident.status} /></td>
      <td><PriorityBadge priority={incident.priority} /></td>
      <td><span className="category-chip">{incident.category}</span></td>
      <td><div className="person-cell"><span className="person-avatar">{personLabel(incident.reporter).slice(0, 1).toUpperCase()}</span>{personLabel(incident.reporter)}</div></td>
      <td><span className="assignee-cell">{personLabel(incident.assignedUser)}</span></td>
      <td className="date-cell">{formatDate(incident.updatedAt, { month: 'short', day: 'numeric' })}</td>
    </tr>
  ));
}

export default function IncidentListPanel({ compact = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryValues = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const page = Number(queryValues.page) || 1;
  const params = {
    page,
    limit: compact ? 6 : 10,
    sortBy: queryValues.sortBy || 'createdAt',
    sortOrder: queryValues.sortOrder || 'desc',
    q: queryValues.q || '',
    status: queryValues.status || '',
    priority: queryValues.priority || '',
    category: queryValues.category || '',
  };
  const [searchDraft, setSearchDraft] = useState(params.q);
  const searchInput = useRef(null);

  useEffect(() => setSearchDraft(params.q), [params.q]);
  useEffect(() => {
    function focusSearch(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);
  useEffect(() => {
    if (compact) return undefined;
    const timer = window.setTimeout(() => {
      if (searchDraft !== params.q) setParam('q', searchDraft);
    }, 325);
    return () => window.clearTimeout(timer);
  }, [searchDraft, params.q, compact]);

  const incidentsQuery = useQuery({
    queryKey: ['incidents', params],
    queryFn: ({ signal }) => getIncidents(params, signal),
    placeholderData: keepPreviousData,
  });

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  }

  function setSort(value) {
    const [sortBy, sortOrder] = value.split(':');
    const next = new URLSearchParams(searchParams);
    next.set('sortBy', sortBy);
    next.set('sortOrder', sortOrder);
    next.set('page', '1');
    setSearchParams(next);
  }

  const result = incidentsQuery.data;
  const pagination = result?.pagination;
  const totalPages = Math.max(pagination?.totalPages || 0, 1);
  const currentSort = `${params.sortBy}:${params.sortOrder}`;

  return (
    <section className={`panel incident-panel ${compact ? 'incident-panel-compact' : ''}`}>
      <div className="panel-heading incident-panel-heading">
        <div><div className="panel-title-row"><h2>{compact ? 'Recent incidents' : 'All incidents'}</h2>{pagination && <span className="result-count">{pagination.total} total</span>}</div><p>{compact ? 'The latest work across your workspace' : 'Search and triage active work across your workspace'}</p></div>
        <div className="panel-heading-actions">
          {compact && <Link className="text-link" to="/incidents">View all <ChevronRight size={15} /></Link>}
          <Link className="button button-primary button-small" to="/incidents/new"><Plus size={16} /> New incident</Link>
        </div>
      </div>

      {!compact && <div className="filter-bar">
        <label className="search-field"><Search size={17} /><input ref={searchInput} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search incidents…" aria-label="Search incidents" /><kbd>⌘ K</kbd></label>
        <span className="filter-divider"><SlidersHorizontal size={16} /> Filters</span>
        <select aria-label="Filter by status" value={params.status} onChange={(event) => setParam('status', event.target.value)}><option value="">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option></select>
        <select aria-label="Filter by priority" value={params.priority} onChange={(event) => setParam('priority', event.target.value)}><option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select>
        <input className="category-filter" aria-label="Filter by category" value={params.category} onChange={(event) => setParam('category', event.target.value)} placeholder="Category" />
        <label className="sort-control"><ArrowDownUp size={15} /><select aria-label="Sort incidents" value={currentSort} onChange={(event) => setSort(event.target.value)}>{sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>}

      {incidentsQuery.isPending && <LoadingState />}
      {incidentsQuery.isError && <ErrorState error={incidentsQuery.error} onRetry={() => incidentsQuery.refetch()} />}
      {result && result.data.length === 0 && <EmptyState title={queryValues.q || queryValues.status || queryValues.priority || queryValues.category ? 'No matching incidents' : 'No incidents yet'} message="Try another search or filter, or create an incident to get started." />}
      {result && result.data.length > 0 && <>
        <div className="table-scroll"><table className="incident-table"><thead><tr><th>Incident</th><th>Status</th><th>Priority</th><th>Category</th><th>Reporter</th><th>Assignee</th><th>Updated</th></tr></thead><tbody><IncidentRows incidents={result.data} /></tbody></table></div>
        {!compact && <div className="pagination-bar"><span>Showing <strong>{(page - 1) * params.limit + 1}–{Math.min(page * params.limit, pagination.total)}</strong> of <strong>{pagination.total}</strong> incidents</span><div className="pagination-actions"><button className="button button-secondary button-small" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}><ChevronLeft size={15} /> Previous</button><span>Page <strong>{page}</strong> of {totalPages}</span><button className="button button-secondary button-small" disabled={page >= totalPages} onClick={() => setParam('page', String(page + 1))}>Next <ChevronRight size={15} /></button></div></div>}
      </>}
    </section>
  );
}
