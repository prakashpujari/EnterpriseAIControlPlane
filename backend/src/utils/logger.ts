import pino from 'pino';
import { env } from '../config';
import os from 'os';

export const logger = pino({
  level: env.NODE_ENV === 'development' ? 'debug' : 'info',
  transport: env.NODE_ENV === 'development' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'HH:MM:ss',
    },
  } : undefined,
  base: {
    pid: process.pid,
    hostname: os.hostname(),
  },
  formatters: {
    level: (label) => ({ level: label }),
  },
});