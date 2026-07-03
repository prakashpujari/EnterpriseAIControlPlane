import { env } from '../config';
import { logger } from '../utils/logger';

// Mock responses for testing when no valid Groq API key is available
const MOCK_RESPONSES: Record<string, string> = {
  default: "I'm here to help! How can I assist you today?",
  greeting: "Hello! How can I help you today?",
  faq: "Based on our knowledge base, here's what I can tell you...",
  rag: "I found some relevant information that might help answer your question.",
  reasoning: "Let me think through this step by step...",
  summary: "Here's a summary of what you asked for.",
};

export class LangChainService {
  static async invokePrompt(
    modelName: string,
    prompt: string,
    temperature = 0.3
  ): Promise<string> {
    try {
      // Log the API key being used (first 10 chars only for security)
      logger.info({
        modelName,
        apiKeyPreview: env.GROQ_API_KEY?.substring(0, 10) + '...',
        nodeEnv: env.NODE_ENV
      }, 'Attempting to call Groq API');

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
          max_tokens: 1000,
        }),
      });

      logger.info({ status: response.status, ok: response.ok }, 'Groq API response received');

      if (!response.ok) {
        const errorText = await response.text();
        logger.error({ status: response.status, error: errorText }, 'Groq API error');
        throw new Error(`Groq API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json() as { choices: [{ message: { content: string } }] };
      logger.info({ contentLength: data.choices[0]?.message?.content?.length }, 'Groq response received');
      return data.choices[0].message.content || '';
    } catch (error) {
      logger.error({ error, modelName, apiKeyPreview: env.GROQ_API_KEY?.substring(0, 10) + '...' }, 'LLM invocation failed');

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
          max_tokens: 1000,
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