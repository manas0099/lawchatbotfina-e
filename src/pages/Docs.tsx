import { Link } from "react-router-dom";
import { ArrowLeft, Book, Server, Code, Zap, Database } from "lucide-react";

const Docs = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F6F6F7] to-white pb-12">
      <header className="bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white py-4 px-6 shadow-lg sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link
            to="/"
            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold flex items-center gap-2">
              <Book size={24} />
              Architecture & Design
            </h1>
            <p className="text-sm opacity-90">Indian Legal Assistant Documentation</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto mt-8 px-4 sm:px-6">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 backdrop-blur-sm">
          <div className="prose prose-purple max-w-none">
            <h2 className="text-3xl font-bold text-gray-900 border-b pb-4 mb-6">System Overview</h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              The Indian Legal Assistant is a modern, full-stack AI application designed to provide accurate legal guidance based on Indian Penal Code (IPC) and related statutes. It leverages a Retrieval-Augmented Generation (RAG) pipeline to ensure hallucinations are minimized and answers are grounded in actual legal text.
            </p>

            <div className="grid md:grid-cols-2 gap-6 my-10">
              <div className="bg-purple-50 rounded-xl p-6 border border-purple-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-purple-200 p-2 rounded-lg text-purple-700">
                    <Code size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 m-0">Frontend</h3>
                </div>
                <ul className="space-y-2 text-gray-700 m-0 p-0 list-none">
                  <li><strong className="text-purple-900">Framework:</strong> React + TypeScript via Vite</li>
                  <li><strong className="text-purple-900">Styling:</strong> Tailwind CSS & shadcn/ui</li>
                  <li><strong className="text-purple-900">Routing:</strong> React Router</li>
                  <li><strong className="text-purple-900">Markdown:</strong> react-markdown</li>
                </ul>
              </div>

              <div className="bg-blue-50 rounded-xl p-6 border border-blue-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-blue-200 p-2 rounded-lg text-blue-700">
                    <Server size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 m-0">Backend API</h3>
                </div>
                <ul className="space-y-2 text-gray-700 m-0 p-0 list-none">
                  <li><strong className="text-blue-900">Framework:</strong> FastAPI (Python 3.12)</li>
                  <li><strong className="text-blue-900">Server:</strong> Uvicorn ASGI</li>
                  <li><strong className="text-blue-900">Role:</strong> API proxy & RAG orchestrator</li>
                </ul>
              </div>

              <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-emerald-200 p-2 rounded-lg text-emerald-700">
                    <Database size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 m-0">AI & RAG Pipeline</h3>
                </div>
                <ul className="space-y-2 text-gray-700 m-0 p-0 list-none">
                  <li><strong className="text-emerald-900">Vector DB:</strong> Faiss (Local CPU index)</li>
                  <li><strong className="text-emerald-900">Embeddings:</strong> HuggingFace (all-MiniLM-L6-v2)</li>
                  <li><strong className="text-emerald-900">LLM Routing:</strong> OpenRouter API</li>
                  <li><strong className="text-emerald-900">Orchestration:</strong> Langchain</li>
                </ul>
              </div>

              <div className="bg-orange-50 rounded-xl p-6 border border-orange-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-orange-200 p-2 rounded-lg text-orange-700">
                    <Zap size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 m-0">Deployment</h3>
                </div>
                <ul className="space-y-2 text-gray-700 m-0 p-0 list-none">
                  <li><strong className="text-orange-900">Host:</strong> Vercel Platform</li>
                  <li><strong className="text-orange-900">Config:</strong> vercel.json & Pipfile</li>
                  <li><strong className="text-orange-900">Architecture:</strong> Edge CDN + Serverless Python Functions</li>
                </ul>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 border-b pb-4 mb-6 mt-12">Design Decisions</h2>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">1. Decoupled Architecture</h3>
            <p className="text-gray-600 mb-6">
              The decision to strictly separate the React frontend from the Python backend allows the frontend to be extremely fast and deployable to a CDN, while the heavy Machine Learning and Vector DB operations are securely executed in isolated Python Serverless functions.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">2. Faiss CPU over Cloud Vector DBs</h3>
            <p className="text-gray-600 mb-6">
              To keep the architecture self-contained and completely free of database-hosting fees, we utilize Facebook's AI Similarity Search (Faiss) in CPU mode. The pre-computed IPC vector index (`index.faiss` and `index.pkl`) is bundled directly with the backend code. This allows instant document retrieval in memory entirely within the Vercel Serverless environment.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">3. UI/UX Aesthetics</h3>
            <p className="text-gray-600 mb-6">
              The user interface leverages modern design patterns, heavily inspired by premium SaaS tools. It utilizes glassmorphism, subtle micro-animations (e.g., pulsing status indicators and staggered message bubbles), and a curated purple/indigo gradient palette to evoke trust, authority, and approachability—key traits for a legal assistant.
            </p>

            <h3 className="text-xl font-semibold mt-6 mb-3">4. Vercel Serverless Optimization</h3>
            <p className="text-gray-600 mb-6">
              Vercel requires specific configuration to run heavy Python libraries. We utilized a strict <code>Pipfile</code> to force Python 3.12 compatibility (bypassing Vercel's default CPython 3.14 which lacks <code>faiss-cpu</code> wheels) and configured <code>vercel.json</code> to transparently rewrite API requests to the Python serverless entry point.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Docs;
