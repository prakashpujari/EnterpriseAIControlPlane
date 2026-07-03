export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user?: User;
  sessionId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: Record<string, unknown>;
  created_at: Date;
  createdAt?: Date; // Alias for compatibility
}

export interface ConversationSession {
  id: string;
  user_id?: string;
  userId?: string;
  title: string;
  created_at: Date;
  updated_at: Date;
}

export interface MemoryEntry {
  type: 'fact' | 'preference' | 'decision';
  content: string;
  userId?: string;
  sessionId?: string;
  importance: number;
  tags?: string[];
}

export interface RAGDocument {
  id: string;
  content: string;
  title: string;
  category: string;
  metadata: Record<string, unknown>;
  rolePermissions: string[];
}

export interface ModelResponse {
  content: string;
  model: string;
  tokens: {
    input: number;
    output: number;
    total: number;
  };
  latency: number;
}

export interface Plan {
  strategy: 'FAQ' | 'RAG' | 'SUMMARY' | 'REASONING';
  confidence: number;
  toolsNeeded: string[];
  reasoning: string;
}

export interface Metrics {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  model: string;
  costUsd: number;
}