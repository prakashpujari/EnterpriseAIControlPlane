# EnterpriseAIControlPlane

Production-grade GenAI + Agentic AI application for Enterprise Customer Support.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │  AI Services    │
│  React + TS     │◄──►│  Node.js + TS   │◄──►│  Groq + Pinecone│
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  PostgreSQL     │
                    │  Redis Cache    │
                    │  LangSmith      │
                    └─────────────────┘
```

## Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9
- Docker (optional)

### Setup

1. **Clone and install dependencies**
```bash
git clone <repo-url>
cd EnterpriseAIControlPlane
npm install
```

2. **Configure environment variables**
```bash
# Backend
cp backend/.env.example backend/.env
# Edit with your API keys

# Frontend
cp frontend/.env.example frontend/.env
```

3. **Run the application**
```bash
# Using Docker
docker-compose up

# Or locally
cd backend && npm run dev
cd ../frontend && npm run dev
```

## Services

| Service | Purpose |
|---------|---------|
| **Groq** | LLM inference (llama-3.1 models) |
| **Pinecone** | Vector database for RAG & memory |
| **PostgreSQL** | Conversation storage & user data |
| **Redis** | Caching layer |
| **LangSmith** | Observability & tracing |

## Project Structure

```
├── backend/           # Node.js API server
│   ├── src/
│   │   ├── config/    # Configuration & models
│   │   ├── gateway/   # Auth, RBAC, routing
│   │   ├── memory/    # STM + LTM
│   │   ├── rag/       # Document retrieval
│   │   ├── agents/    # AI agents
│   │   └── services/  # Core services
│   └── package.json
│
├── frontend/          # React application
│   └── src/
│       ├── components/
│       ├── services/
│       └── types/
│
└── docker-compose.yml
```

## Roles

- **Support Engineer** - Standard support queries
- **Mortgage Analyst** - Mortgage-specific documentation
- **Compliance Officer** - Full access + audit
- **Product Owner** - Product documentation

## Security

- `.env` files are gitignored
- JWT authentication required
- Role-based access control
- PII scanning on all outputs