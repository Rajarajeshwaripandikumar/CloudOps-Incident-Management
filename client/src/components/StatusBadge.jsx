export default function StatusBadge({ status = 'Open' }) {
  const className = status.toLowerCase().replaceAll(' ', '-');
  return <span className={`status-badge status-${className}`}><i />{status}</span>;
}
