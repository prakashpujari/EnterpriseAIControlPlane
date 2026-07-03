import axios, { AxiosInstance } from 'axios';
import { User, ChatMessage, ConversationSession, Metrics, DriftStatus } from '../types';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: '/api',
      timeout: 30000,
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  // Chat
  async sendMessage(message: string, sessionId?: string): Promise<ChatMessage> {
    const response = await this.client.post('/chat', { message, sessionId });
    return response.data;
  }

  async getMessages(sessionId: string): Promise<ChatMessage[]> {
    const response = await this.client.get(`/chat/${sessionId}/messages`);
    return response.data;
  }

  // Sessions
  async createSession(title: string): Promise<ConversationSession> {
    const response = await this.client.post('/sessions', { title });
    return response.data;
  }

  async listSessions(): Promise<ConversationSession[]> {
    const response = await this.client.get('/sessions');
    return response.data;
  }

  // Metrics
  async getMetrics(): Promise<Metrics> {
    const response = await this.client.get('/metrics');
    return response.data;
  }

  async getDriftStatus(): Promise<DriftStatus> {
    const response = await this.client.get('/metrics/drift');
    return response.data;
  }
}

export const apiClient = new ApiClient();