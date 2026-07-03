import { env } from '../config';
import { logger } from '../utils/logger';

export class LangSmithService {
  static configure(): void {
    if (!env.LANGSMITH_API_KEY) {
      logger.warn('LangSmith API key not configured');
      return;
    }

    process.env.LANGSMITH_API_KEY = env.LANGSMITH_API_KEY;
    if (env.LANGSMITH_PROJECT) {
      process.env.LANGSMITH_PROJECT = env.LANGSMITH_PROJECT;
    }
    process.env.LANGSMITH_ENDPOINT = 'https://api.langsmith.com';

    logger.info('LangSmith configured successfully');
  }

  static createRun(name: string, runType: 'llm' | 'chain' | 'agent' = 'llm') {
    return {
      name,
      runType,
      project: env.LANGSMITH_PROJECT || 'enterprise-customer-support',
    };
  }

  static async logMetrics(metrics: {
    promptTokens: number;
    completionTokens: number;
    latencyMs: number;
    model: string;
    costUsd: number;
    sessionId?: string;
  }) {
    logger.info({ metrics }, 'Model metrics logged');
  }
}