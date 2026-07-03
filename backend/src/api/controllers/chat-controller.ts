import { Request, Response } from 'express';
import * as crypto from 'crypto';
import { logger } from '../../utils/logger';
import { STMRepository } from '../../memory/stm/repository';
import { OrchestrationService } from '../../services/orchestration-service';

const stmRepo = new STMRepository();
const orchestrationService = new OrchestrationService();

export const chatController = {
  sendMessage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { message, sessionId } = req.body;
      const userId = req.user?.id;
      const userRole = req.user?.role || 'support_engineer';

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      logger.info({ userId, sessionId, message }, 'Chat message received');

      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const session = await stmRepo.createSession(userId, 'New conversation');
        currentSessionId = session.id;
      }

      await stmRepo.addMessage(currentSessionId, 'user', message);

      const state = {
        query: message,
        role: userRole,
        userId,
        sessionId: currentSessionId,
        context: '',
        plan: null,
        result: '',
        sources: [],
        valid: false,
        metrics: {
          promptTokens: 0,
          completionTokens: 0,
          latencyMs: 0,
          model: '',
          costUsd: 0,
        },
      };

      const result = await orchestrationService.processQuery(state);

      res.json({
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.result,
        sessionId: currentSessionId,
        createdAt: new Date(),
      });
    } catch (error) {
      logger.error({ error }, 'Error processing chat message');
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  getMessages: async (req: Request, res: Response): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const messages = await stmRepo.getMessages(sessionId);
      res.json(messages);
    } catch (error) {
      logger.error({ error }, 'Error fetching messages');
      res.status(500).json({ error: 'Internal server error' });
    }
  },
};