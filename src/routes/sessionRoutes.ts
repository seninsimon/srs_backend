import express from 'express';
import {
  getSessions,
  createSession,
  getSession,
  updateSession,
  deleteSession,
  assignHost,
  generateJoinLink,
  verifyJoin,
} from '../controllers/sessionController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { createSessionSchema, assignHostSchema } from '../utils/validationSchemas';
import { verifyJoinToken } from '../utils/jwt';

const router = express.Router();

// Public join verification (no auth required)
router.get('/:sessionId/verify', (req, res, next) => {
  const { token } = req.query;
  if (!token || !verifyJoinToken(token as string)) {
    return res.status(401).json({ error: 'Invalid or expired join token' });
  }
  next();
}, verifyJoin);

// Protected routes
router.use(authenticate);

router.get('/', getSessions);
router.post('/', validate(createSessionSchema), createSession);
router.get('/:id', getSession);
router.put('/:id', updateSession);
router.delete('/:id', deleteSession);
router.patch('/:id/assign-host', authorize('super_admin'), validate(assignHostSchema), assignHost);
router.post('/:id/generate-join-link', authorize('super_admin', 'host'), generateJoinLink);

export default router;