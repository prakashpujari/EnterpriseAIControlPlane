import { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';

interface ChatWindowProps {
  role: string;
  token: string | null;
}

export default function ChatWindow({ role, token }: ChatWindowProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Check backend health on mount
  useEffect(() => {
    if (token) {
      checkBackendHealth();
    }
  }, [token]);

  const checkBackendHealth = async () => {
    try {
      const response = await fetch('/api/health', {
        method: 'GET',
      });
      if (!response.ok) {
        setBackendError('Backend server is not responding. Please check if the server is running.');
      } else {
        setBackendError(null);
      }
    } catch (err) {
      setBackendError('Cannot connect to backend server. Please check if the server is running on port 3002.');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading || !token) return;

    setError(null);
    setBackendError(null);

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input,
      createdAt: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message');
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.content || data.result || 'No response received.',
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);

      // Check if it's a network error
      if (errorMessage.includes('fetch') || errorMessage.includes('network') || errorMessage.includes('CORS')) {
        setBackendError('Cannot connect to backend server. Please ensure the backend is running.');
      }

      const errorAssistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Sorry, I encountered an error: ${errorMessage}. Please try again.`,
        createdAt: new Date(),
      };
      setMessages(prev => [...prev, errorAssistantMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (messages.length > 0) {
      const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
      if (lastUserMessage) {
        setInput(lastUserMessage.content);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 bg-white px-4 py-3">
        <h2 className="text-lg font-semibold text-gray-800">Enterprise AI Support Assistant</h2>
        <p className="text-sm text-gray-500">Role: {role}</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            <p>Start a conversation by typing a message below.</p>
            {!token && <p className="mt-2 text-sm text-blue-600">Please login first.</p>}
            {backendError && (
              <p className="mt-2 text-sm text-red-600">{backendError}</p>
            )}
          </div>
        )}

        {messages.map(msg => (
          <div
            key={msg.id}
            className={`max-w-3xl px-4 py-3 rounded-lg ${
              msg.role === 'user'
                ? 'ml-auto bg-blue-600 text-white'
                : 'mr-auto bg-white shadow-sm text-gray-800'
            }`}
            style={{ maxWidth: '75%' }}
          >
            <div className="whitespace-pre-wrap text-base">{msg.content}</div>
            <div className={`text-xs mt-2 ${msg.role === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="mr-auto bg-white shadow-sm rounded-lg px-4 py-3" style={{ maxWidth: '75%' }}>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-lg text-sm">
            {error}
            <button
              onClick={handleRetry}
              className="ml-2 underline text-red-600 hover:text-red-800"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 border-t border-gray-200 bg-white p-4">
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !loading && handleSend()}
            placeholder={token ? "Type your message..." : "Please login to chat"}
            disabled={!token || loading}
            className={`flex-1 rounded-lg border px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              !token || loading
                ? 'bg-gray-100 border-gray-300 cursor-not-allowed'
                : 'bg-white border-gray-300'
            }`}
          />
          <button
            onClick={handleSend}
            disabled={!token || loading || !input.trim()}
            className={`px-6 py-3 rounded-lg font-medium text-white transition-colors ${
              !token || loading || !input.trim()
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}