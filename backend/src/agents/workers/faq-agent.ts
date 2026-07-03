import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { logger } from '../../utils/logger';

export class FAQAgent {
  private faqDatabase: Array<{ id: string; question: string; answer: string }> = [];

  async findAnswer(query: string): Promise<string | null> {
    const match = this.faqDatabase.find(faq =>
      faq.question.toLowerCase().includes(query.toLowerCase())
    );

    if (match) {
      return match.answer;
    }

    return null;
  }

  async generateResponse(query: string, _context: string): Promise<string> {
    try {
      const prompt = PROMPT_TEMPLATES.faq
        .replace('{query}', query)
        .replace('{faqs}', JSON.stringify(this.faqDatabase.slice(0, 10)));

      const response = await LangChainService.invokePrompt(
        MODEL_CONFIG.medium.name,
        prompt,
        0.3
      );

      return response;
    } catch (error) {
      logger.error({ error, query }, 'FAQ agent failed');
      throw error;
    }
  }
}