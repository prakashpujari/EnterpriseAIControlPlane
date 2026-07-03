import { getPineconeClient, PINECONE_INDEXES } from './pinecone-client';
import { env } from '../../config';
import { logger } from '../../utils/logger';

export class EmbeddingService {
  private async getEmbedding(text: string): Promise<number[]> {
    const HF_API_KEY = process.env.HUGGINGFACE_API_KEY || '';

    if (!HF_API_KEY) {
      logger.warn('No HuggingFace API key, returning zero vector');
      return new Array(384).fill(0);
    }

    const response = await fetch('https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text }),
    });

    if (!response.ok) {
      logger.warn('Embedding API failed, using fallback');
      return new Array(384).fill(0);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : new Array(384).fill(0);
  }

  async upsertMemory(
    namespace: 'long-term-memory' | 'summarized-context',
    id: string,
    content: string,
    metadata: Record<string, unknown>
  ): Promise<void> {
    try {
      const embedding = await this.getEmbedding(content);
      const client = getPineconeClient();
      const index = client.Index(env.PINECONE_INDEX_NAME || PINECONE_INDEXES.LTM_MEMORY);

      await index.namespace(namespace).upsert([{
        id,
        values: embedding,
        metadata: { content, ...metadata } as any,
      }]);

      logger.debug({ id, namespace, embeddingLength: embedding.length }, 'Memory upserted to Pinecone');
    } catch (error) {
      logger.error({ error, id }, 'Failed to upsert memory');
    }
  }

  async queryMemory(
    namespace: 'long-term-memory' | 'summarized-context',
    query: string,
    topK = 5,
    filter?: Record<string, unknown>
  ): Promise<Array<{ id: string; score: number; content: string; metadata: Record<string, unknown> }>> {
    try {
      const embedding = await this.getEmbedding(query);
      const client = getPineconeClient();
      const index = client.Index(env.PINECONE_INDEX_NAME || PINECONE_INDEXES.LTM_MEMORY);

      const queryResult = await index.namespace(namespace).query({
        vector: embedding,
        topK,
        filter: filter || undefined,
        includeMetadata: true,
      });

      const results = (queryResult.matches || [])
        .filter(m => m.metadata)
        .map(m => ({
          id: m.id,
          score: m.score ?? 0,
          content: (m.metadata?.content as string) || '',
          metadata: m.metadata as Record<string, unknown>,
        }));

      return results;
    } catch (error) {
      logger.error({ error, query }, 'Failed to query memory');
      return [];
    }
  }
}