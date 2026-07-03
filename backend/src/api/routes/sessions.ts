import { Router } from 'express';
import { sessionController } from '../controllers/session-controller';

const router = Router();

router.get('/', sessionController.listSessions);
router.post('/', sessionController.createSession);
router.get('/:id', sessionController.getSession);
router.delete('/:id', sessionController.deleteSession);

export default router;