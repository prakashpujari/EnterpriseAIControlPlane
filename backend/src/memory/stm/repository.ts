import { DatabaseClient } from '../../database/client';
import { ChatMessage, ConversationSession } from '../../utils/types';

// Shared in-memory storage (static so it's shared across instances)
const inMemorySessions = new Map<string, ConversationSession>();
const inMemoryMessages = new Map<string, ChatMessage[]>();
let useInMemoryMode = false;

export class STMRepository {
  async createSession(userId: string, title: string): Promise<ConversationSession> {
    if (!useInMemoryMode) {
      try {
        const result = await DatabaseClient.query(
          'INSERT INTO sessions (user_id, title) VALUES ($1, $2) RETURNING *',
          [userId, title]
        );
        return result.rows[0];
      } catch (error) {
        // Fall back to in-memory mode if database unavailable
        useInMemoryMode = true;
      }
    }

    // In-memory mode
    const session: ConversationSession = {
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      userId,
      title,
      created_at: new Date(),
      updated_at: new Date(),
    };
    inMemorySessions.set(session.id, session);
    inMemoryMessages.set(session.id, []);
    return session;
  }

  async getSession(id: string, userId: string): Promise<ConversationSession | null> {
    if (useInMemoryMode) {
      const session = inMemorySessions.get(id);
      return session?.userId === userId ? session : null;
    }
    const result = await DatabaseClient.query(
      'SELECT * FROM sessions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rows[0] || null;
  }

  async listSessions(userId: string): Promise<ConversationSession[]> {
    if (useInMemoryMode) {
      return Array.from(inMemorySessions.values()).filter(s => s.userId === userId);
    }
    const result = await DatabaseClient.query(
      'SELECT * FROM sessions WHERE user_id = $1 ORDER BY updated_at DESC',
      [userId]
    );
    return result.rows;
  }

  async deleteSession(id: string, userId: string): Promise<void> {
    if (useInMemoryMode) {
      inMemorySessions.delete(id);
      inMemoryMessages.delete(id);
      return;
    }
    await DatabaseClient.query(
      'DELETE FROM sessions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  }

  async addMessage(sessionId: string, role: 'user' | 'assistant' | 'system', content: string, metadata?: Record<string, unknown>): Promise<ChatMessage> {
    if (useInMemoryMode) {
      const messages = inMemoryMessages.get(sessionId) || [];
      const message: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        role,
        content,
        created_at: new Date(),
        metadata,
      };
      messages.push(message);
      inMemoryMessages.set(sessionId, messages);
      return message;
    }
    const result = await DatabaseClient.query(
      `INSERT INTO conversation_turns (session_id, role, content, metadata)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [sessionId, role, content, metadata ? JSON.stringify(metadata) : null]
    );
    return result.rows[0];
  }

  async getMessages(sessionId: string, limit = 100): Promise<ChatMessage[]> {
    if (useInMemoryMode) {
      const messages = inMemoryMessages.get(sessionId) || [];
      return messages.slice(-limit);
    }
    const result = await DatabaseClient.query(
      `SELECT * FROM conversation_turns
       WHERE session_id = $1
       ORDER BY created_at ASC
       LIMIT $2`,
      [sessionId, limit]
    );
    return result.rows;
  }

  async updateSessionTitle(id: string, title: string): Promise<void> {
    if (useInMemoryMode) {
      const session = inMemorySessions.get(id);
      if (session) {
        session.title = title;
        session.updated_at = new Date();
      }
      return;
    }
    await DatabaseClient.query(
      'UPDATE sessions SET title = $1, updated_at = NOW() WHERE id = $2',
      [title, id]
    );
  }

  async getSessionSummary(sessionId: string): Promise<string | null> {
    if (useInMemoryMode) {
      // In-memory mode doesn't have summaries
      return null;
    }
    const result = await DatabaseClient.query(
      'SELECT summary FROM conversation_summaries WHERE session_id = $1 ORDER BY created_at DESC LIMIT 1',
      [sessionId]
    );
    return result.rows[0]?.summary || null;
  }

  async createSummary(sessionId: string, summary: string, keyFacts: string[], decisions: string[], constraints: string[]): Promise<void> {
    if (useInMemoryMode) {
      // In-memory mode doesn't support summaries
      return;
    }
    await DatabaseClient.query(
      `INSERT INTO conversation_summaries (session_id, summary, key_facts, decisions, constraints)
       VALUES ($1, $2, $3, $4, $5)`,
      [sessionId, summary, JSON.stringify(keyFacts), JSON.stringify(decisions), JSON.stringify(constraints)]
    );
  }
}