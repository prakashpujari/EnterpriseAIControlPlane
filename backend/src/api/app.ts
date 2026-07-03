import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
// Logger is used in middleware

import { env } from '../config';

// Import routes
import chatRoutes from './routes/chat';
import sessionRoutes from './routes/sessions';
import metricsRoutes from './routes/metrics';
import adminRoutes from './routes/admin';

// Import middleware
import { authMiddleware } from './middleware/auth-middleware';
import { rateLimitMiddleware } from './middleware/rate-limit-middleware';
import { loggingMiddleware } from './middleware/logging-middleware';
import { errorHandler } from '../utils/error-handler';

export function createApp(): Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(compression());

  // CORS
  app.use(cors({
    origin: env.NODE_ENV === 'development' ? true : process.env.FRONTEND_URL,
    credentials: true,
  }));

  // Body parsing
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Logging
  app.use(loggingMiddleware);

  // Rate limiting
  app.use(rateLimitMiddleware);

  // Auth (protected routes)
  app.use('/api/chat', authMiddleware);
  app.use('/api/sessions', authMiddleware);
  app.use('/api/metrics', authMiddleware);
  app.use('/api/admin', authMiddleware);

  // Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/chat', chatRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/metrics', metricsRoutes);
  app.use('/api/admin', adminRoutes);

  // Error handling
  app.use(errorHandler);

  return app;
}