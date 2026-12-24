import { Router } from 'express';
import * as incidentController from '../../controllers/incident.controller.js';
import validateRequest from '../../middleware/validateRequest.js';
import {
  createIncidentSchema,
  incidentIdSchema,
  listIncidentsSchema,
  updateIncidentSchema,
} from '../../validators/incident.schema.js';

const router = Router();

router.route('/')
  .post(validateRequest(createIncidentSchema), incidentController.createIncident)
  .get(validateRequest(listIncidentsSchema), incidentController.listIncidents);

router.get('/analytics', incidentController.getIncidentAnalytics);

router.route('/:id')
  .get(validateRequest(incidentIdSchema), incidentController.getIncident)
  .patch(validateRequest(updateIncidentSchema), incidentController.updateIncident)
  .delete(validateRequest(incidentIdSchema), incidentController.deleteIncident);

export default router;
