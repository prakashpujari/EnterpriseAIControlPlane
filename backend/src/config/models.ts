export const MODEL_CONFIG = {
  // Small models for fast operations
  small: {
    name: 'llama-3.1-8b-instant',  // Groq model
    maxTokens: 4000,
    temperature: 0.1,
    useCase: 'compression, summarization, fast responses',
  },

  // Balanced models for most operations
  medium: {
    name: 'llama-3.1-8b-instant',  // Groq model (using working model)
    maxTokens: 4000,
    temperature: 0.3,
    useCase: 'standard queries, FAQ, RAG retrieval',
  },

  // Large models for complex reasoning
  large: {
    name: 'llama-3.1-8b-instant',  // Groq model (using working model)
    maxTokens: 4000,
    temperature: 0.5,
    useCase: 'complex reasoning, escalation, analysis',
  },
} as const;

export type ModelSize = keyof typeof MODEL_CONFIG;

export const ROLE_MODEL_ROUTING = {
  support_engineer: {
    default: 'medium',
    complex: 'large',
    fast: 'small',
  },
  mortgage_analyst: {
    default: 'medium',
    complex: 'large',
    fast: 'small',
  },
  compliance_officer: {
    default: 'large',
    complex: 'large',
    fast: 'medium',
  },
  product_owner: {
    default: 'medium',
    complex: 'large',
    fast: 'small',
  },
} as const;

export type Role = keyof typeof ROLE_MODEL_ROUTING;

export const TOKEN_LIMITS = {
  support_engineer: 4000,
  mortgage_analyst: 8000,
  compliance_officer: 12000,
  product_owner: 6000,
} as const;