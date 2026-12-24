import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react';

export function LoadingState({ label = 'Loading incidents…' }) {
  return <div className="page-state"><LoaderCircle className="spin" size={25} /><p>{label}</p></div>;
}

export function ErrorState({ error, onRetry }) {
  return <div className="page-state page-state-error"><AlertCircle size={26} /><strong>We couldn’t load this view</strong><p>{error?.message || 'Please try again.'}</p>{onRetry && <button className="button button-secondary" onClick={onRetry}>Try again</button>}</div>;
}

export function EmptyState({ title = 'No incidents yet', message = 'New incidents will appear here once they are created.' }) {
  return <div className="empty-state"><span className="empty-icon"><Inbox size={22} /></span><strong>{title}</strong><p>{message}</p></div>;
}
