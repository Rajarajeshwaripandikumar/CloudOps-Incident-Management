export const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, options).format(date);
}

export function personLabel(person) {
  return person?.name || (typeof person === 'string' ? person : 'Unassigned');
}

export function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '—';
}

export function shortId(id = '') {
  return id ? `INC-${id.slice(-6).toUpperCase()}` : 'Incident';
}

function localDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function buildTrend(items, days = 7) {
  const now = new Date();
  const dateKeys = Array.from({ length: days }, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (days - index - 1));
    return date;
  });
  const counts = new Map(dateKeys.map((date) => [localDateKey(date), 0]));
  items.forEach((incident) => {
    const date = new Date(incident.createdAt);
    if (!Number.isNaN(date.getTime())) {
      const key = localDateKey(date);
      if (counts.has(key)) counts.set(key, counts.get(key) + 1);
    }
  });
  return dateKeys.map((date) => ({
    day: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date),
    date: localDateKey(date),
    incidents: counts.get(localDateKey(date)) || 0,
  }));
}

export function buildPriorityDistribution(items) {
  return PRIORITIES.map((priority) => ({
    priority,
    count: items.filter((incident) => incident.priority === priority).length,
  }));
}
