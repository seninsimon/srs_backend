import express from 'express';
import { createFlag, getSessionFlags } from '../controllers/flagController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { createFlagSchema } from '../utils/validationSchemas';

const router = express.Router();

router.use(authenticate);

router.post('/', validate(createFlagSchema), createFlag);
router.get('/session/:sessionId', getSessionFlags);

export default router;