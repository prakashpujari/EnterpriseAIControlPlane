import { useState, useEffect } from 'react';
import ChatWindow from './components/ChatWindow';
import RoleSelector from './components/RoleSelector';
import MetricsPanel from './components/MetricsPanel';

function App() {
  const [role, setRole] = useState('support_engineer');
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  // Check for token on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const handleLogin = () => {
    const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InRlc3QtdXNlci0xMjMiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJuYW1lIjoiVGVzdCBVc2VyIiwicm9sZSI6InN1cHBvcnRfZW5naW5lZXIiLCJpYXQiOjE3ODMwMTk3ODEsImV4cCI6MTc4MzYyNDU4MX0.r4h2CWspFs-1ZAbUbUg85KcQxC6nMAU-FGtUwV752yg';
    localStorage.setItem('token', testToken);
    setToken(testToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="flex-shrink-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Enterprise AI Support Assistant</h1>
          <p className="text-sm text-gray-500">GenAI + Agentic AI Customer Support</p>
        </div>
        <div className="flex items-center gap-4">
          <RoleSelector value={role} onChange={setRole} />
          {token ? (
            <button
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={handleLogin}
              className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
            >
              Login (Test)
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat Window */}
        <main className="flex-1 overflow-hidden">
          <ChatWindow role={role} token={token} />
        </main>

        {/* Sidebar */}
        <aside className="w-80 border-l border-gray-200 bg-white p-4 overflow-y-auto">
          <MetricsPanel />
        </aside>
      </div>
    </div>
  );
}

export default App;