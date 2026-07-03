import { Router } from 'express';
import { chatController } from '../controllers/chat-controller';

const router = Router();

router.post('/', chatController.sendMessage);
router.get('/:sessionId/messages', chatController.getMessages);

export default router;