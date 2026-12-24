import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from 'recharts';
import { getIncidentAnalytics } from '../api/incidents.js';
import { ErrorState, LoadingState } from './PageState.jsx';

const priorityColors = { Critical: '#dc4c64', High: '#ec8d4c', Medium: '#e6b84b', Low: '#45a887' };

export default function IncidentCharts() {
  const query = useQuery({ queryKey: ['incident-analytics'], queryFn: ({ signal }) => getIncidentAnalytics(signal) });
  if (query.isPending) return <div className="charts-grid"><div className="panel chart-panel"><LoadingState label="Loading trend..." /></div><div className="panel chart-panel"><LoadingState label="Loading priorities..." /></div></div>;
  if (query.isError) return <div className="panel chart-error"><ErrorState error={query.error} onRetry={() => query.refetch()} /></div>;

  const { total, priorities, trend: dailyTrend } = query.data;
  const recentTotal = dailyTrend.reduce((sum, entry) => sum + entry.incidents, 0);
  const trend = dailyTrend.map((entry) => ({
    ...entry,
    day: new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      timeZone: 'UTC',
    }).format(new Date(`${entry.date}T00:00:00Z`)),
  }));

  return (
    <div className="charts-grid">
      <section className="panel chart-panel">
        <div className="panel-heading chart-heading"><div><h2>Incident trend</h2><p>Created over the last 7 days - {recentTotal} incidents</p></div><span className="chart-key"><i className="trend-key" /> Incidents</span></div>
        {total === 0 ? <div className="chart-empty">No incident activity to chart yet.</div> : <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}><defs><linearGradient id="incidentTrendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5279ec" stopOpacity={0.2} /><stop offset="95%" stopColor="#5279ec" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf0f5" strokeDasharray="3 5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#929bae', fontSize: 11 }} dy={8} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#929bae', fontSize: 11 }} /><Tooltip contentStyle={{ border: '1px solid #e8ebf1', borderRadius: 10, boxShadow: '0 10px 30px rgba(20,34,61,.12)' }} labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''} /><Area type="monotone" dataKey="incidents" stroke="#5279ec" strokeWidth={2.5} fill="url(#incidentTrendFill)" activeDot={{ r: 4, strokeWidth: 0 }} /></AreaChart></ResponsiveContainer></div>}
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading chart-heading"><div><h2>Priority distribution</h2><p>Current mix - {total} incidents</p></div></div>
        {total === 0 ? <div className="chart-empty">Priority counts will appear with your first incident.</div> : <div className="priority-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={priorities} layout="vertical" margin={{ top: 3, right: 22, left: 0, bottom: 0 }}><CartesianGrid horizontal={false} stroke="#edf0f5" /><XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#929bae', fontSize: 11 }} /><YAxis type="category" dataKey="priority" width={62} axisLine={false} tickLine={false} tick={{ fill: '#69758a', fontSize: 12, fontWeight: 600 }} /><Tooltip cursor={{ fill: '#f7f8fb' }} contentStyle={{ border: '1px solid #e8ebf1', borderRadius: 10 }} /><Bar dataKey="count" radius={[0, 5, 5, 0]} barSize={17}>{priorities.map((entry) => <Cell key={entry.priority} fill={priorityColors[entry.priority]} />)}</Bar></BarChart></ResponsiveContainer></div>}
      </section>
    </div>
  );
}
