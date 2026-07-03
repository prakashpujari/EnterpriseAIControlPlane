export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: Date;
}

export interface ConversationSession {
  id: string;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Role = 'support_engineer' | 'mortgage_analyst' | 'compliance_officer' | 'product_owner';

export interface Metrics {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  model: string;
  costUsd: number;
}

export interface DriftStatus {
  modelDrift: 'stable' | 'warning' | 'critical';
  dataDrift: 'stable' | 'warning' | 'critical';
  userDrift: 'stable' | 'warning' | 'critical';
  alerts: string[];
}