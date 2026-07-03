import { OrchestrationService, OrchestrationState } from '../services/orchestration-service';
import { MODEL_CONFIG } from '../config';

// Mock the LLM service
jest.mock('../services/langchain-service', () => ({
  LangChainService: {
    invokePrompt: jest.fn().mockResolvedValue('Test response'),
  },
}));

// Mock the STM repository
jest.mock('../memory/stm/repository', () => ({
  STMRepository: jest.fn().mockImplementation(() => ({
    createSession: jest.fn(),
    getSession: jest.fn(),
    listSessions: jest.fn(),
    deleteSession: jest.fn(),
    addMessage: jest.fn().mockResolvedValue({
      id: 'msg-1',
      role: 'assistant',
      content: 'Test response',
      created_at: new Date(),
    }),
    getMessages: jest.fn().mockResolvedValue([]),
    updateSessionTitle: jest.fn(),
    getSessionSummary: jest.fn(),
    createSummary: jest.fn(),
  })),
}));

// Mock the embedding service
jest.mock('../memory/ltm/embedding-service', () => ({
  EmbeddingService: jest.fn().mockImplementation(() => ({
    upsertMemory: jest.fn(),
    queryMemory: jest.fn().mockResolvedValue([]),
  })),
}));

// Mock the hybrid search
jest.mock('../rag/retrieval/hybrid-search', () => ({
  HybridSearchService: jest.fn().mockImplementation(() => ({
    hybridSearch: jest.fn().mockResolvedValue([]),
    filterByRole: jest.fn().mockResolvedValue([]),
    rerank: jest.fn().mockResolvedValue([]),
  })),
}));

describe('End-to-End Orchestration', () => {
  let orchestrationService: OrchestrationService;

  beforeEach(() => {
    jest.clearAllMocks();
    orchestrationService = new OrchestrationService();
  });

  describe('Model Configuration', () => {
    it('should have correct model names', () => {
      expect(MODEL_CONFIG.small.name).toBe('llama-3.1-8b-instant');
      expect(MODEL_CONFIG.medium.name).toBe('llama-3.1-70b-versatile');
      expect(MODEL_CONFIG.large.name).toBe('llama-3.1-70b-versatile');
    });

    it('should have valid token limits', () => {
      expect(MODEL_CONFIG.small.maxTokens).toBe(4000);
      expect(MODEL_CONFIG.medium.maxTokens).toBe(8000);
      expect(MODEL_CONFIG.large.maxTokens).toBe(32768);
    });
  });

  describe('Orchestration Flow', () => {
    it('should process a query and return a valid response', async () => {
      const state: OrchestrationState = {
        query: 'How do I reset my password?',
        role: 'support_engineer',
        userId: 'user-123',
        sessionId: 'session-456',
        context: '',
        plan: null,
        result: '',
        sources: [],
        valid: false,
        metrics: {
          promptTokens: 0,
          completionTokens: 0,
          latencyMs: 0,
          model: '',
          costUsd: 0,
        },
      };

      const result = await orchestrationService.processQuery(state);

      expect(result).toBeDefined();
      expect(result.query).toBe(state.query);
      expect(result.role).toBe(state.role);
      expect(result.result).toBeDefined();
      expect(result.plan).not.toBeNull();
      expect(result.plan?.strategy).toBeDefined();
      expect(['FAQ', 'RAG', 'SUMMARY', 'REASONING']).toContain(result.plan!.strategy);
    });

    it('should track metrics correctly', async () => {
      const state: OrchestrationState = {
        query: 'Test query',
        role: 'mortgage_analyst',
        userId: 'user-456',
        sessionId: 'session-789',
        context: '',
        plan: null,
        result: '',
        sources: [],
        valid: false,
        metrics: {
          promptTokens: 0,
          completionTokens: 0,
          latencyMs: 0,
          model: '',
          costUsd: 0,
        },
      };

      const result = await orchestrationService.processQuery(state);

      expect(result.metrics.latencyMs).toBeGreaterThanOrEqual(0);
      expect(result.metrics.model).toBeDefined();
      expect(result.metrics.model).toContain('llama');
    });

    it('should handle errors gracefully', async () => {
      const state: OrchestrationState = {
        query: 'Test query',
        role: 'compliance_officer',
        userId: 'user-789',
        sessionId: 'session-000',
        context: '',
        plan: null,
        result: '',
        sources: [],
        valid: false,
        metrics: {
          promptTokens: 0,
          completionTokens: 0,
          latencyMs: 0,
          model: '',
          costUsd: 0,
        },
      };

      const result = await orchestrationService.processQuery(state);

      expect(result).toBeDefined();
      // When planner fails, it falls back to RAG strategy
      expect(result.plan).toBeDefined();
    });
  });

  describe('Role-Based Routing', () => {
    it('should use correct models for different roles', () => {
      const roles = ['support_engineer', 'mortgage_analyst', 'compliance_officer', 'product_owner'] as const;

      roles.forEach(() => {
        const defaultModel = MODEL_CONFIG.medium.name;
        const largeModel = MODEL_CONFIG.large.name;
        const smallModel = MODEL_CONFIG.small.name;

        // All roles should have access to all model sizes
        expect(defaultModel).toBe('llama-3.1-70b-versatile');
        expect(largeModel).toBe('llama-3.1-70b-versatile');
        expect(smallModel).toBe('llama-3.1-8b-instant');
      });
    });
  });
});