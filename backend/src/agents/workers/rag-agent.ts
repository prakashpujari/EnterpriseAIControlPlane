import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { logger } from '../../utils/logger';
import { HybridSearchService } from '../../rag/retrieval/hybrid-search';

export class RAGAgent {
  constructor(private searchService = new HybridSearchService()) {}

  async retrieveAndRespond(
    query: string,
    role: string,
    _sessionId?: string
  ): Promise<{ response: string; sources: any[] }> {
    try {
      const documents = await this.searchService.hybridSearch(query, role, 20);
      const filteredDocs = await this.searchService.filterByRole(documents, role);
      const rankedDocs = await this.searchService.rerank(filteredDocs, query);

      const topDocs = rankedDocs.slice(0, 5);

      const prompt = PROMPT_TEMPLATES.rag
        .replace('{query}', query)
        .replace('{documents}', JSON.stringify(topDocs.map((d: any) => ({ id: d.id, title: d.title, content: d.content }))));

      const response = await LangChainService.invokePrompt(
        MODEL_CONFIG.medium.name,
        prompt,
        0.3
      );

      logger.info({ query, docCount: topDocs.length }, 'RAG response generated');

      return {
        response,
        sources: topDocs,
      };
    } catch (error) {
      logger.error({ error, query }, 'RAG agent failed');
      throw error;
    }
  }
}