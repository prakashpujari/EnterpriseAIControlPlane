import { getPineconeClient, PINECONE_INDEXES } from '../../memory/ltm/pinecone-client';
import { env } from '../../config';
import { logger } from '../../utils/logger';

export interface RAGDocument {
  id: string;
  content: string;
  title: string;
  category: string;
  metadata: Record<string, unknown>;
  rolePermissions: string[];
}

export class HybridSearchService {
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

  async hybridSearch(
    query: string,
    role: string,
    topK = 20
  ): Promise<RAGDocument[]> {
    try {
      const embedding = await this.getEmbedding(query);
      const client = getPineconeClient();
      const index = client.Index(env.PINECONE_INDEX_NAME || PINECONE_INDEXES.RAG_DOCUMENTS);

      const queryResult = await index.query({
        vector: embedding,
        topK,
        includeMetadata: true,
      });

      const documents: RAGDocument[] = [];
      for (const match of queryResult.matches || []) {
        const metadata = match.metadata as Record<string, unknown> || {};
        documents.push({
          id: match.id,
          content: (metadata.content as string) || '',
          title: (metadata.title as string) || match.id,
          category: (metadata.category as string) || 'general',
          metadata,
          rolePermissions: (metadata.rolePermissions as string[]) || ['all'],
        });
      }

      logger.debug({ query, role, topK, resultCount: documents.length }, 'Performing hybrid search');
      return documents;
    } catch (error) {
      logger.error({ error, query }, 'Hybrid search failed');
      return [];
    }
  }

  async filterByRole(documents: RAGDocument[], role: string): Promise<RAGDocument[]> {
    return documents.filter((doc: RAGDocument) =>
      doc.rolePermissions.includes(role) || doc.rolePermissions.includes('all')
    );
  }

  async rerank(documents: RAGDocument[], query: string): Promise<RAGDocument[]> {
    // Simple keyword-based reranking as a fallback
    return documents.sort((a: RAGDocument, b: RAGDocument) => {
      const queryLower = query.toLowerCase();
      const contentALower = a.content.toLowerCase();
      const contentBLower = b.content.toLowerCase();

      // Count query term occurrences
      const aMatches = (contentALower.match(new RegExp(queryLower, 'g')) || []).length;
      const bMatches = (contentBLower.match(new RegExp(queryLower, 'g')) || []).length;

      return bMatches - aMatches;
    });
  }
}