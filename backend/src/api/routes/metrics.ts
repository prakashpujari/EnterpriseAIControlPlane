import { Router } from 'express';
import { metricsController } from '../controllers/metrics-controller';

const router = Router();

router.get('/', metricsController.getMetrics);
router.get('/costs', metricsController.getCosts);
router.get('/drift', metricsController.getDriftStatus);

export default router;