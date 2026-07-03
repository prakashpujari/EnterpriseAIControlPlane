import { Pinecone } from '@pinecone-database/pinecone';
import { env } from '../../config';
import { logger } from '../../utils/logger';

let pinecone: Pinecone | null = null;

export function getPineconeClient(): Pinecone {
  if (!pinecone) {
    pinecone = new Pinecone({
      apiKey: env.PINECONE_API_KEY,
    });
  }
  return pinecone;
}

export async function initPinecone(): Promise<void> {
  try {
    getPineconeClient();
    logger.info('Pinecone initialized successfully');
  } catch (error) {
    logger.error({ error }, 'Failed to initialize Pinecone');
    throw error;
  }
}

export const PINECONE_INDEXES = {
  RAG_DOCUMENTS: 'enterprise-knowledge',
  LTM_MEMORY: 'user-memories',
  CONTEXT_SUMMARIES: 'conversation-context',
} as const;