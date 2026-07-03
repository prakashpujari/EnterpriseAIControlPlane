import { logger } from './logger';

export interface AppError extends Error {
  statusCode: number;
  isOperational: boolean;
}

export class ApplicationError extends Error implements AppError {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.name = this.constructor.name;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends ApplicationError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class UnauthorizedError extends ApplicationError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
  }
}

export class ForbiddenError extends ApplicationError {
  constructor(message: string = 'Forbidden') {
    super(message, 403);
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message: string = 'Not Found') {
    super(message, 404);
  }
}

export class RateLimitError extends ApplicationError {
  constructor(message: string = 'Too Many Requests') {
    super(message, 429);
  }
}

export function errorHandler(error: Error, req: any, res: any, _next: any) {
  if (error instanceof ApplicationError) {
    logger.error({
      message: error.message,
      statusCode: error.statusCode,
      stack: error.stack,
    }, error.message);
    res.status(error.statusCode).json({
      error: error.message,
      isOperational: error.isOperational,
    });
    return;
  }

  logger.error({
    message: error.message,
    stack: error.stack,
  }, 'Unexpected error');

  res.status(500).json({
    error: 'Internal Server Error',
    isOperational: false,
  });
}