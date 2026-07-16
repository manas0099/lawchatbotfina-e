# Indian Legal Assistant - Architecture & Design

The Indian Legal Assistant is a modern, full-stack AI application designed to provide accurate legal guidance based on the Indian Penal Code (IPC) and related statutes. It leverages a Retrieval-Augmented Generation (RAG) pipeline to ensure hallucinations are minimized and answers are grounded in actual legal text.

## System Architecture

### 1. Frontend (Client Layer)
- **Framework:** React + TypeScript built with Vite.
- **Styling:** Tailwind CSS & shadcn/ui.
- **Routing:** React Router.
- **Markdown Rendering:** `react-markdown` (for rendering AI responses).
- **State Management:** React hooks (`useState`, `useEffect`).

### 2. Backend API (Server Layer)
- **Framework:** FastAPI (Python 3.12).
- **Server:** Uvicorn ASGI.
- **Role:** API proxy & RAG orchestrator, handling requests securely without exposing API keys to the client.

### 3. AI & RAG Pipeline (Data Layer)
- **Vector Database:** Faiss (Facebook AI Similarity Search) running locally via CPU.
- **Embeddings:** HuggingFace (`all-MiniLM-L6-v2`) used to convert queries and chunks into vector space.
- **LLM Routing:** OpenRouter API (utilizing Gemini/Claude models).
- **Orchestration:** Langchain (connecting the DB retriever to the LLM).

### 4. Deployment Environment
- **Host:** Vercel Platform.
- **Configuration:** `vercel.json` (route rewriting) & `Pipfile` (environment lock).
- **Architecture:** Global Edge CDN for the frontend + Serverless Python Functions for the FastAPI backend.

---

## Key Design Decisions

### 1. Decoupled Full-Stack Architecture
The decision to strictly separate the React frontend from the Python backend allows the frontend to be extremely fast and deployable to a CDN, while the heavy Machine Learning and Vector DB operations are securely executed in isolated Python Serverless functions.

### 2. Faiss CPU over Cloud Vector DBs
To keep the architecture self-contained and completely free of database-hosting fees, we utilize Faiss in CPU mode. The pre-computed IPC vector index (`index.faiss` and `index.pkl`) is bundled directly with the backend code. This allows instant document retrieval in memory entirely within the Vercel Serverless environment.

### 3. UI/UX Aesthetics
The user interface leverages modern design patterns, heavily inspired by premium SaaS tools. It utilizes glassmorphism, subtle micro-animations (e.g., pulsing status indicators and staggered message bubbles), and a curated purple/indigo gradient palette to evoke trust, authority, and approachability—key traits for a legal assistant.

### 4. Vercel Serverless Optimization
Vercel requires specific configuration to run heavy Python libraries. We utilized a strict `Pipfile` to force Python 3.12 compatibility (bypassing Vercel's default CPython 3.14 which lacks `faiss-cpu` wheels) and configured `vercel.json` to transparently rewrite API requests to the Python serverless entry point.
