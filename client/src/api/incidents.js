import { request } from './http.js';

export async function getIncidents(params, signal) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
  });
  const suffix = query.size ? `?${query.toString()}` : '';
  return request(`/incidents${suffix}`, { signal });
}

export async function getIncident(id, signal) {
  const result = await request(`/incidents/${encodeURIComponent(id)}`, { signal });
  return result.data;
}

export async function createIncident(fields) {
  const result = await request('/incidents', { method: 'POST', body: fields });
  return result.data;
}

export async function updateIncident(id, fields) {
  const result = await request(`/incidents/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: fields,
  });
  return result.data;
}

export function deleteIncident(id) {
  return request(`/incidents/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

const STATUS_KEYS = ['Open', 'In Progress', 'Resolved', 'Closed'];

export async function getIncidentStats(signal) {
  const results = await Promise.all(STATUS_KEYS.map(async (status) => {
    const result = await getIncidents({ status, page: 1, limit: 1 }, signal);
    return [status, result.pagination.total];
  }));
  return Object.fromEntries(results);
}

export async function getIncidentAnalytics(signal) {
  const result = await request('/incidents/analytics', { signal });
  return result.data;
}
