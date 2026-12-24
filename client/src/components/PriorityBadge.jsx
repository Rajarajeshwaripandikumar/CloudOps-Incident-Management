import { AlertTriangle, ArrowDown, ArrowUp, Flame } from 'lucide-react';

const icons = {
  Low: ArrowDown,
  Medium: AlertTriangle,
  High: ArrowUp,
  Critical: Flame,
};

export default function PriorityBadge({ priority = 'Medium' }) {
  const Icon = icons[priority] || AlertTriangle;
  return <span className={`priority-badge priority-${priority.toLowerCase()}`}><Icon size={14} strokeWidth={2.2} />{priority}</span>;
}
