import { Router } from 'express';
import {
  createUser,
  listUsers,
} from '../../controllers/user.controller.js';
import validateRequest from '../../middleware/validateRequest.js';
import {
  createUserSchema,
  listUsersSchema,
} from '../../validators/user.schema.js';

const router = Router();

router.get('/', validateRequest(listUsersSchema), listUsers);
router.post('/', validateRequest(createUserSchema), createUser);

export default router;