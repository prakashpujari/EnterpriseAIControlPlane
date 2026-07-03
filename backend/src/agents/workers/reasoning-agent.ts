import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { logger } from '../../utils/logger';

export class ReasoningAgent {
  async performReasoning(
    query: string,
    context: string,
    role: string
  ): Promise<string> {
    try {
      const prompt = PROMPT_TEMPLATES.reasoning
        .replace('{query}', query)
        .replace('{context}', context)
        .replace('{role}', role);

      const response = await LangChainService.invokePrompt(
        MODEL_CONFIG.large.name,
        prompt,
        0.5
      );

      logger.info({ query, role }, 'Reasoning completed');
      return response;
    } catch (error) {
      logger.error({ error, query }, 'Reasoning agent failed');
      throw error;
    }
  }
}