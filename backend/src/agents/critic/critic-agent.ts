import { LangChainService } from '../../services/langchain-service';
import { PROMPT_TEMPLATES, MODEL_CONFIG } from '../../config';
import { logger } from '../../utils/logger';
import { PromptGuard } from '../../gateway/guardrails/prompt-guard';

interface CriticResult {
  valid: boolean;
  issues: string[];
  suggestions: string[];
}

export class CriticAgent {
  async validate(
    response: string,
    sources: any[],
    role: string
  ): Promise<CriticResult> {
    try {
      const piiCheck = PromptGuard.scanForPII(response);
      if (piiCheck.hasPII) {
        return {
          valid: false,
          issues: ['PII detected in response', ...piiCheck.findings],
          suggestions: ['Remove sensitive information'],
        };
      }

      const blockedCheck = PromptGuard.checkBlockedContent(response);
      if (blockedCheck.blocked) {
        return {
          valid: false,
          issues: [blockedCheck.reason!],
          suggestions: ['Rewrite response without restricted content'],
        };
      }

      const prompt = PROMPT_TEMPLATES.critic
        .replace('{response}', response)
        .replace('{sources}', JSON.stringify(sources))
        .replace('{role}', role);

      const llmResponse = await LangChainService.invokePrompt(
        MODEL_CONFIG.small.name,
        prompt,
        0.1
      );

      const result: CriticResult = JSON.parse(llmResponse);
      logger.info({ role, valid: result.valid, issues: result.issues.length }, 'Critic validation complete');
      return result;
    } catch (error) {
      logger.error({ error }, 'Critic agent failed');
      return {
        valid: false,
        issues: ['Validation error'],
        suggestions: ['Review response manually'],
      };
    }
  }
}