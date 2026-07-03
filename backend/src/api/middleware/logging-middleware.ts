import { Request, Response, NextFunction } from 'express';
import { logger } from '../../utils/logger';

export function loggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();
  const requestId = crypto.randomUUID();

  (req as any).requestId = requestId;

  logger.info({
    requestId,
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
  }, 'Request started');

  const originalSend = res.send;
  res.send = function(body: any) {
    const duration = Date.now() - startTime;
    logger.info({
      requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      durationMs: duration,
    }, 'Request completed');
    return originalSend.call(this, body);
  };

  next();
}