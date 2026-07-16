# VAKIL - Indian Legal Assistant

AI-powered legal chatbot for Indian law (IPC/BNS), built with React + FastAPI.

Developed by **Manas** — MIT Alandi Campus.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | FastAPI, Python 3.13 |
| AI | OpenRouter API (Gemini 2.5 Flash) |
| Vector DB | FAISS (pre-built index from BNS/IPC documents) |

## Project Structure

```
├── api/                  # FastAPI backend
│   ├── app.py            # Routes, CORS, rate limiting
│   └── ai_features.py    # AI service (RAG + LLM)
├── src/                  # React frontend
│   ├── api/              # API client
│   ├── components/ui/    # shadcn/ui components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities
│   └── pages/            # Page components
├── ipc_vector_db/        # FAISS index files
├── public/               # Static assets
├── requirements.txt      # Python dependencies
└── package.json          # Node dependencies
```

## Installation

### Prerequisites

- Python 3.10+
- Node.js 18+
- [OpenRouter API key](https://openrouter.ai/keys)

### Setup

```bash
# Clone the repository
git clone <repo-url>
cd major

# Copy environment variables
cp .env.example .env
# Edit .env and add your OPENROUTER_API_KEY

# Backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt

# Frontend
npm install
```

## Running Locally

```bash
# Terminal 1 — Backend (port 8000)
venv\Scripts\activate
uvicorn api.app:app --reload

# Terminal 2 — Frontend (port 8080)
npm run dev
```

Open http://localhost:8080 in your browser.

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENROUTER_API_KEY` | ✅ | — | OpenRouter API key for LLM access |
| `CORS_ORIGINS` | No | `http://localhost:8080,http://localhost:5173` | Allowed frontend origins |
| `LLM_MODEL` | No | `google/gemini-2.5-flash` | LLM model to use |
| `LLM_MAX_TOKENS` | No | `512` | Max response tokens |
| `LLM_TEMPERATURE` | No | `0.1` | LLM temperature |
| `VITE_API_BASE_URL` | No | `http://localhost:8000` | Backend API URL for frontend |

## Deployment

### Frontend → Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Set `VITE_API_BASE_URL` to your deployed backend URL in Vercel environment variables.

### Backend → Render

Push to GitHub and connect the repo on [Render](https://render.com). The `render.yaml` blueprint is pre-configured.

Set `OPENROUTER_API_KEY` and `CORS_ORIGINS` in Render environment variables.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/chat` | Send a legal query with conversation history |
| `GET` | `/health` | Health check |
| `GET` | `/docs` | Interactive API documentation (Swagger) |

## License

MIT
