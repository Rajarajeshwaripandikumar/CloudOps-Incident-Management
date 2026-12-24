import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <section className="not-found panel"><span>404</span><h2>Page not found</h2><p>This CloudOps view does not exist.</p><Link className="button button-primary" to="/">Return to overview</Link></section>;
}
