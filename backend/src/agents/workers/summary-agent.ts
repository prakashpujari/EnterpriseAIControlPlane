import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { logger } from '../../utils/logger';

export class SummaryAgent {
  async summarize(message: string): Promise<string> {
    try {
      const prompt = PROMPT_TEMPLATES.summarizer.replace('{message}', message);

      const response = await LangChainService.invokePrompt(
        MODEL_CONFIG.small.name,
        prompt,
        0.1
      );

      logger.info({ messageLength: message.length, summaryLength: response.length }, 'Message summarized');
      return response;
    } catch (error) {
      logger.error({ error }, 'Summary agent failed');
      throw error;
    }
  }
}