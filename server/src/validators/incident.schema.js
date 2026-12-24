import { z } from 'zod';
import { INCIDENT_PRIORITIES, INCIDENT_STATUSES } from '../models/Incident.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Must be a valid MongoDB ObjectId.');

export const incidentIdSchema = z.object({
  params: z.object({ id: objectId }),
});

const incidentFields = {
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(3).max(10_000),
  category: z.string().trim().min(2).max(80),
  priority: z.enum(INCIDENT_PRIORITIES),
  status: z.enum(INCIDENT_STATUSES),
  reporter: objectId,
  assignedUser: objectId.nullable(),
};

export const createIncidentSchema = z.object({
  body: z.object({
    title: incidentFields.title,
    description: incidentFields.description,
    category: incidentFields.category,
    priority: incidentFields.priority.optional(),
    status: incidentFields.status.optional(),
    reporter: incidentFields.reporter,
    assignedUser: incidentFields.assignedUser.optional(),
  }).strict(),
});

export const updateIncidentSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object(incidentFields).partial().strict().refine(
    (body) => Object.keys(body).length > 0,
    'Provide at least one field to update.',
  ),
});

export const listIncidentsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(['createdAt', 'updatedAt', 'title', 'priority', 'status']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    status: z.enum(INCIDENT_STATUSES).optional(),
    priority: z.enum(INCIDENT_PRIORITIES).optional(),
    category: z.string().trim().min(1).max(80).optional(),
    reporter: objectId.optional(),
    assignedUser: objectId.optional(),
    q: z.string().trim().min(1).max(100).optional(),
  }).strict(),
});
