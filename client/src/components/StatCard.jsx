import { ArrowUpRight } from 'lucide-react';

export default function StatCard({ label, value, description, icon: Icon, tone = 'blue', loading = false }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-card-top"><span className="stat-icon"><Icon size={18} strokeWidth={2} /></span><ArrowUpRight className="stat-arrow" size={16} /></div>
      <p>{label}</p>
      <strong className={loading ? 'skeleton-value' : ''}>{loading ? '—' : Number(value || 0).toLocaleString()}</strong>
      <span className="stat-description">{description}</span>
    </article>
  );
}
