
import { useEffect, useState } from 'react';
import { ArrowLeft, LoaderCircle, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PRIORITIES, STATUSES } from '../utils/incidents.js';

const emptyForm = {
  title: '',
  description: '',
  category: '',
  priority: 'Medium',
  status: 'Open',
  reporter: '',
  assignedUser: '',
};

function userId(value) {
  if (!value) return '';
  return typeof value === 'object' ? value._id || '' : value;
}

export default function IncidentForm({
  initialIncident,
  users = [],
  submitting,
  error,
  onSubmit,
}) {
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const editing = Boolean(initialIncident);

  useEffect(() => {
    if (!initialIncident) {
      setForm(emptyForm);
      return;
    }

    setForm({
      title: initialIncident.title || '',
      description: initialIncident.description || '',
      category: initialIncident.category || '',
      priority: initialIncident.priority || 'Medium',
      status: initialIncident.status || 'Open',
      reporter: userId(initialIncident.reporter),
      assignedUser: userId(initialIncident.assignedUser),
    });
  }, [initialIncident]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setFormError('');

    if (!form.reporter) {
      setFormError('Please select a reporter.');
      return;
    }

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        priority: form.priority,
        status: form.status,
        reporter: form.reporter,
        assignedUser: form.assignedUser || null,
      });
    } catch {
      // The parent mutation renders the API error below the form.
    }
  }

  return (
    <form className="incident-form panel" onSubmit={submit}>
      <div className="form-section-heading">
        <span className="form-step">01</span>
        <div>
          <h2>Incident information</h2>
          <p>Describe the issue and give responders the context they need.</p>
        </div>
      </div>

      <div className="form-grid">
        <label className="form-field form-field-wide">
          <span>Incident title <i>*</i></span>
          <input
            required
            minLength={3}
            maxLength={200}
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="e.g. Elevated latency on checkout API"
          />
          <small>Use a concise summary of the impact.</small>
        </label>

        <label className="form-field form-field-wide">
          <span>Description <i>*</i></span>
          <textarea
            required
            minLength={3}
            maxLength={10000}
            rows={5}
            value={form.description}
            onChange={(event) => update('description', event.target.value)}
            placeholder="What happened, who is affected, and what has been tried?"
          />
          <small>{form.description.length.toLocaleString()} / 10,000 characters</small>
        </label>

        <label className="form-field">
          <span>Category <i>*</i></span>
          <input
            required
            minLength={2}
            maxLength={80}
            value={form.category}
            onChange={(event) => update('category', event.target.value)}
            placeholder="Infrastructure, Network..."
          />
        </label>

        <label className="form-field">
          <span>Priority <i>*</i></span>
          <select
            value={form.priority}
            onChange={(event) => update('priority', event.target.value)}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Status <i>*</i></span>
          <select
            value={form.status}
            onChange={(event) => update('status', event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-section-heading form-ownership-heading">
        <span className="form-step">02</span>
        <div>
          <h2>People and ownership</h2>
          <p>Select existing active users for reporting and assignment.</p>
        </div>
      </div>

      <div className="form-grid">
        <label className="form-field">
          <span>Reporter <i>*</i></span>
          <select
            required
            value={form.reporter}
            onChange={(event) => update('reporter', event.target.value)}
          >
            <option value="">Select reporter</option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          <small>Who reported this incident?</small>
        </label>

        <label className="form-field">
          <span>Assigned user</span>
          <select
            value={form.assignedUser}
            onChange={(event) => update('assignedUser', event.target.value)}
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
          <small>Choose who will handle this incident.</small>
        </label>
      </div>

      {(formError || error) && (
        <div className="form-error" role="alert">
          {formError || error.message}
        </div>
      )}

      <div className="form-actions">
        <Link
          className="button button-secondary"
          to={initialIncident ? `/incidents/${initialIncident._id}` : '/incidents'}
        >
          <ArrowLeft size={16} /> Cancel
        </Link>

        <button
          className="button button-primary"
          type="submit"
          disabled={submitting || users.length === 0}
        >
          {submitting
            ? <LoaderCircle className="spin" size={16} />
            : <Save size={16} />}
          {submitting ? 'Saving...' : editing ? 'Save changes' : 'Create incident'}
        </button>
      </div>

      {users.length === 0 && (
        <p role="status">No active users found. Create a user before creating an incident.</p>
      )}
    </form>
  );
}
