import { request } from './http.js';

export async function getUsers(signal) {
  const result = await request('/users', { signal });
  return result.data;
}

export async function createUser(fields) {
  const result = await request('/users', {
    method: 'POST',
    body: fields,
  });

  return result.data;
}