import { Request, Response } from 'express';
import { logger } from '../../utils/logger';
import { STMRepository } from '../../memory/stm/repository';

const stmRepo = new STMRepository();

export const sessionController = {
  listSessions: async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      const sessions = await stmRepo.listSessions(userId!);
      res.json(sessions);
    } catch (error) {
      logger.error({ error }, 'Error listing sessions');
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  createSession: async (req: Request, res: Response): Promise<void> => {
    try {
      const { title } = req.body;
      const userId = req.user?.id;
      const session = await stmRepo.createSession(userId!, title || 'New conversation');
      res.status(201).json(session);
    } catch (error) {
      logger.error({ error }, 'Error creating session');
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  getSession: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const session = await stmRepo.getSession(id, userId!);
      if (!session) {
        res.status(404).json({ error: 'Session not found' });
        return;
      }
      res.json(session);
    } catch (error) {
      logger.error({ error }, 'Error getting session');
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  deleteSession: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      await stmRepo.deleteSession(id, userId!);
      res.status(204).send();
    } catch (error) {
      logger.error({ error }, 'Error deleting session');
      res.status(500).json({ error: 'Internal server error' });
    }
  },
};