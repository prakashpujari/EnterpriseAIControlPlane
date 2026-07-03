import { env } from '../config';
import { logger } from '../utils/logger';

export class LangChainService {
  static async invokePrompt(
    modelName: string,
    prompt: string,
    temperature = 0.3
  ): Promise<string> {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: prompt }],
          temperature,
          max_tokens: 8000,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error({ status: response.status, error: errorText }, 'Groq API error');
        throw new Error(`Groq API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json() as { choices: [{ message: { content: string } }] };
      return data.choices[0].message.content || '';
    } catch (error) {
      logger.error({ error, modelName }, 'LLM invocation failed');
      // Return a fallback response instead of throwing
      return "I'm sorry, I'm having trouble connecting to the AI service right now. Please try again later.";
    }
  }

  static async streamPrompt(
    modelName: string,
    prompt: string,
    temperature = 0.3,
    onChunk: (chunk: string) => void
  ): Promise<void> {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: prompt }],
          temperature,
          max_tokens: 8000,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let done = false;
      while (!done) {
        const chunk = await reader.read();
        done = chunk.done;
        if (done) break;
        const decoded = decoder.decode(chunk.value);
        onChunk(decoded);
      }
    } catch (error) {
      logger.error({ error, modelName }, 'LLM streaming failed');
      onChunk('Sorry, I encountered an error connecting to the AI service.');
    }
  }
}