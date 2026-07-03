import { Router } from 'express';
import { adminController } from '../controllers/admin-controller';

const router = Router();

router.get('/users', adminController.listUsers);
router.post('/models/route', adminController.updateModelRoute);
router.get('/config', adminController.getConfig);

export default router;