import * as incidentService from '../services/incident.service.js';

export async function createIncident(request, response, next) {
  try {
    const incident = await incidentService.createIncident(request.validated.body);
    response.status(201).json({ status: 'ok', data: incident });
  } catch (error) {
    next(error);
  }
}

export async function listIncidents(request, response, next) {
  try {
    const result = await incidentService.listIncidents(request.validated.query);
    response.json({ status: 'ok', data: result.items, pagination: result.pagination });
  } catch (error) {
    next(error);
  }
}

export async function getIncidentAnalytics(_request, response, next) {
  try {
    const analytics = await incidentService.getIncidentAnalytics();
    response.json({ status: 'ok', data: analytics });
  } catch (error) {
    next(error);
  }
}

export async function getIncident(request, response, next) {
  try {
    const incident = await incidentService.getIncident(request.validated.params.id);
    response.json({ status: 'ok', data: incident });
  } catch (error) {
    next(error);
  }
}

export async function updateIncident(request, response, next) {
  try {
    const incident = await incidentService.updateIncident(
      request.validated.params.id,
      request.validated.body,
    );
    response.json({ status: 'ok', data: incident });
  } catch (error) {
    next(error);
  }
}

export async function deleteIncident(request, response, next) {
  try {
    await incidentService.deleteIncident(request.validated.params.id);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
}
