import { PlannerAgent } from '../agents/planner/planner-agent';
import { FAQAgent } from '../agents/workers/faq-agent';
import { RAGAgent } from '../agents/workers/rag-agent';
import { SummaryAgent } from '../agents/workers/summary-agent';
import { ReasoningAgent } from '../agents/workers/reasoning-agent';
import { CriticAgent } from '../agents/critic/critic-agent';
import { MemoryAgent } from '../agents/memory/memory-agent';
import { STMRepository } from '../memory/stm/repository';
import { MODEL_CONFIG } from '../config';
import { logger } from '../utils/logger';

const plannerAgent = new PlannerAgent();
const faqAgent = new FAQAgent();
const ragAgent = new RAGAgent();
const summaryAgent = new SummaryAgent();
const reasoningAgent = new ReasoningAgent();
const criticAgent = new CriticAgent();
const memoryAgent = new MemoryAgent();

export interface OrchestrationState {
  query: string;
  role: string;
  userId: string;
  sessionId: string;
  context: string;
  plan: {
    strategy: 'FAQ' | 'RAG' | 'SUMMARY' | 'REASONING';
    confidence: number;
  } | null;
  result: string;
  sources: any[];
  valid: boolean;
  metrics: {
    promptTokens: number;
    completionTokens: number;
    latencyMs: number;
    model: string;
    costUsd: number;
  };
}

export class OrchestrationService {
  private stmRepo = new STMRepository();

  async processQuery(state: OrchestrationState): Promise<OrchestrationState> {
    const startTime = Date.now();

    try {
      const context = await this.buildContext(state);
      const plan = await plannerAgent.decideStrategy(state.query, state.role, context);

      let result: string;
      let sources: any[] = [];
      let modelUsed: string = MODEL_CONFIG.medium.name;

      switch (plan.strategy) {
        case 'FAQ': {
          result = await faqAgent.generateResponse(state.query, context);
          modelUsed = MODEL_CONFIG.medium.name;
          break;
        }
        case 'RAG': {
          const ragResult = await ragAgent.retrieveAndRespond(state.query, state.role, state.sessionId);
          result = ragResult.response;
          sources = ragResult.sources;
          modelUsed = MODEL_CONFIG.medium.name;
          break;
        }
        case 'SUMMARY': {
          result = await summaryAgent.summarize(state.query);
          modelUsed = MODEL_CONFIG.small.name;
          break;
        }
        case 'REASONING': {
          result = await reasoningAgent.performReasoning(state.query, context, state.role);
          modelUsed = MODEL_CONFIG.large.name;
          break;
        }
        default: {
          const defaultResult = await ragAgent.retrieveAndRespond(state.query, state.role, state.sessionId);
          result = defaultResult.response;
          sources = defaultResult.sources;
          modelUsed = MODEL_CONFIG.medium.name;
        }
      }

      const criticResult = await criticAgent.validate(result, sources, state.role);

      await this.updateMemory(state, result);

      const latency = Date.now() - startTime;

      return {
        ...state,
        plan,
        result: criticResult.valid ? result : result,
        sources,
        valid: criticResult.valid,
        metrics: {
          promptTokens: 0,
          completionTokens: 0,
          latencyMs: latency,
          model: modelUsed,
          costUsd: 0,
        },
      };
    } catch (error) {
      logger.error({ error, query: state.query }, 'Orchestration failed');
      // Return a fallback response instead of throwing
      return {
        ...state,
        plan: { strategy: 'FAQ', confidence: 0.5 },
        result: "I'm sorry, I encountered an error processing your request. Please try again.",
        sources: [],
        valid: false,
        metrics: {
          promptTokens: 0,
          completionTokens: 0,
          latencyMs: Date.now() - startTime,
          model: 'fallback',
          costUsd: 0,
        },
      };
    }
  }

  private async buildContext(state: OrchestrationState): Promise<string> {
    try {
      const messages = await this.stmRepo.getMessages(state.sessionId);
      const facts = await memoryAgent.retrieveRelevantMemory(state.userId, state.query);
      return `Recent messages: ${JSON.stringify(messages.slice(-3))}\nRelevant facts: ${JSON.stringify(facts)}`;
    } catch (error) {
      logger.error({ error }, 'Failed to build context');
      return '';
    }
  }

  private async updateMemory(state: OrchestrationState, result: string): Promise<void> {
    try {
      await this.stmRepo.addMessage(state.sessionId, 'assistant', result);
    } catch (error) {
      logger.error({ error }, 'Failed to update memory');
    }
  }
}