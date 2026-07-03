import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import { logger } from '../../utils/logger';

const rateLimiter = new RateLimiterMemory({
  points: 100,
  duration: 60,
});

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = req.ip || 'unknown';

  rateLimiter.consume(key)
    .then(() => next())
    .catch(() => {
      logger.warn({ ip: key }, 'Rate limit exceeded');
      res.status(429).json({
        error: 'Too many requests',
        retryAfter: 60,
      });
    });
}