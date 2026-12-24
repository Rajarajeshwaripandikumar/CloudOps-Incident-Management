
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { createIncident, getIncident, updateIncident } from '../api/incidents.js';
import { getUsers } from '../api/users.js';
import IncidentForm from '../components/IncidentForm.jsx';
import { ErrorState, LoadingState } from '../components/PageState.jsx';

export default function IncidentFormPage({ mode }) {
  const editing = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const incidentQuery = useQuery({
    queryKey: ['incident', id],
    queryFn: ({ signal }) => getIncident(id, signal),
    enabled: editing,
  });

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: ({ signal }) => getUsers(signal),
  });

  const mutation = useMutation({
    mutationFn: (fields) => editing
      ? updateIncident(id, fields)
      : createIncident(fields),
    onSuccess: async (incident) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['incidents'] }),
        queryClient.invalidateQueries({ queryKey: ['incident-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['incident-analytics'] }),
      ]);
      navigate(`/incidents/${incident._id}`, { replace: true });
    },
  });

  if (editing && incidentQuery.isPending) {
    return <LoadingState label="Loading incident details..." />;
  }

  if (editing && incidentQuery.isError) {
    return (
      <ErrorState
        error={incidentQuery.error}
        onRetry={() => incidentQuery.refetch()}
      />
    );
  }

  if (usersQuery.isPending) {
    return <LoadingState label="Loading users..." />;
  }

  if (usersQuery.isError) {
    return (
      <ErrorState
        error={usersQuery.error}
        onRetry={() => usersQuery.refetch()}
      />
    );
  }

  return (
    <div className="form-page">
      <div className="page-intro">
        <div>
          <p className="eyebrow-light">
            {editing ? 'UPDATE RECORD' : 'NEW RECORD'}
          </p>
          <h2>{editing ? 'Edit incident' : 'Create an incident'}</h2>
          <p>
            {editing
              ? 'Keep the latest details and ownership in sync.'
              : 'Share the essential details so your team can respond.'}
          </p>
        </div>
      </div>

      <IncidentForm
        initialIncident={editing ? incidentQuery.data : undefined}
        users={usersQuery.data}
        submitting={mutation.isPending}
        error={mutation.error}
        onSubmit={(fields) => mutation.mutateAsync(fields)}
      />
    </div>
  );
}
