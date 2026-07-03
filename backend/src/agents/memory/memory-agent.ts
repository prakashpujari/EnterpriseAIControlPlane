import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { STMRepository } from '../../memory/stm/repository';
import { EmbeddingService } from '../../memory/ltm/embedding-service';
import { logger } from '../../utils/logger';
import { ChatMessage } from '../../utils/types';

export class MemoryAgent {
  constructor(
    private stmRepo = new STMRepository(),
    private ltmService = new EmbeddingService()
  ) {}

  async updateMemory(
    userId: string,
    sessionId: string,
    messages: ChatMessage[]
  ): Promise<void> {
    try {
      const extractionPrompt = PROMPT_TEMPLATES.memoryExtractor
        .replace('{messages}', JSON.stringify(messages.slice(-10)));

      const extraction = await LangChainService.invokePrompt(
        MODEL_CONFIG.small.name,
        extractionPrompt,
        0.1
      );

      const extracted = JSON.parse(extraction);

      for (const fact of extracted.facts || []) {
        await this.ltmService.upsertMemory(
          'long-term-memory',
          `fact-${userId}-${Date.now()}`,
          fact,
          { userId, type: 'fact', importance: 0.7 }
        );
      }

      for (const pref of extracted.preferences || []) {
        await this.ltmService.upsertMemory(
          'long-term-memory',
          `pref-${userId}-${Date.now()}`,
          pref,
          { userId, type: 'preference', importance: 0.5 }
        );
      }

      for (const decision of extracted.decisions || []) {
        await this.ltmService.upsertMemory(
          'long-term-memory',
          `decision-${userId}-${Date.now()}`,
          decision,
          { userId, type: 'decision', importance: 0.9 }
        );
      }

      logger.info({ userId, facts: extracted.facts?.length, preferences: extracted.preferences?.length, decisions: extracted.decisions?.length }, 'Memory updated');
    } catch (error) {
      logger.error({ error, userId }, 'Memory agent failed');
    }
  }

  async retrieveRelevantMemory(userId: string, query: string): Promise<string[]> {
    try {
      const results = await this.ltmService.queryMemory(
        'long-term-memory',
        query,
        5,
        { userId }
      );

      return results.map(r => r.content);
    } catch (error) {
      logger.error({ error, userId }, 'Failed to retrieve memory');
      return [];
    }
  }
}