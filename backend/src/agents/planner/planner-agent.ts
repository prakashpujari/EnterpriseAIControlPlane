import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { logger } from '../../utils/logger';
import { Plan } from '../../utils/types';

export class PlannerAgent {
  async decideStrategy(query: string, role: string, context: string): Promise<Plan> {
    try {
      const prompt = PROMPT_TEMPLATES.planner
        .replace('{query}', query)
        .replace('{role}', role)
        .replace('{context}', context);

      const response = await LangChainService.invokePrompt(
        MODEL_CONFIG.small.name,
        prompt,
        0.1
      );

      // Try to parse JSON, fallback to default
      try {
        const plan: Plan = JSON.parse(response);
        logger.info({ query, role, plan }, 'Planner decided strategy');
        return plan;
      } catch {
        return {
          strategy: 'RAG',
          confidence: 0.5,
          toolsNeeded: ['rag'],
          reasoning: 'Default due to parse error',
        };
      }
    } catch (error) {
      logger.error({ error, query }, 'Planner failed, defaulting to RAG');
      return {
        strategy: 'RAG',
        confidence: 0.5,
        toolsNeeded: ['rag'],
        reasoning: 'Default fallback due to planner error',
      };
    }
  }
}