# ai_features.py
import logging
import os

import faiss
import numpy as np
import pickle
import requests
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("vakil.ai")

# Config
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
if not OPENROUTER_API_KEY:
    raise RuntimeError("OPENROUTER_API_KEY environment variable is required")

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VECTOR_STORE_PATH = os.path.join(PROJECT_ROOT, "ipc_vector_db")
LLM_MODEL = os.getenv("LLM_MODEL", "google/gemini-2.5-flash")
LLM_MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "512"))
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.1"))

# --- FAISS and Docstore Loading ---
def load_vector_store():
    index_path = os.path.join(VECTOR_STORE_PATH, "index.faiss")
    pkl_path = os.path.join(VECTOR_STORE_PATH, "index.pkl")
    if not os.path.exists(index_path) or not os.path.exists(pkl_path):
        raise FileNotFoundError("FAISS index files not found.")
    index = faiss.read_index(index_path)
    with open(pkl_path, "rb") as f:
        data = pickle.load(f)
        docstore = data[0]
        if hasattr(docstore, "_dict"):
            texts = [doc.page_content for doc in docstore._dict.values()]
        elif isinstance(docstore, dict):
            texts = [doc.page_content for doc in docstore.values()]
        else:
            texts = docstore
    return index, texts


_index, _texts = load_vector_store()
logger.info(f"Loaded FAISS index with {len(_texts)} document chunks")

SYSTEM_PROMPT = (
    "You are VAKIL, an expert Indian legal assistant. "
    "Answer questions about BNS (Bharatiya Nyaya Sanhita) and IPC (Indian Penal Code). "
    "Always cite specific section numbers when applicable. "
    "Use simple, easy-to-understand language. "
    "If you are unsure, say so honestly. "
    "Keep answers concise (3-6 sentences).\n\n"
    "Relevant legal context:\n{context}"
)


def _retrieve_context(user_input: str, top_k: int = 4) -> str:
    """Hybrid retrieval: keyword matching + FAISS vector similarity."""
    keywords = user_input.lower().split()

    # 1. Keyword search (good for section numbers, exact terms)
    keyword_results = []
    for t in _texts:
        if any(k in t.lower() for k in keywords):
            keyword_results.append(str(t))
            if len(keyword_results) >= top_k:
                break

    # 2. FAISS vector similarity search (good for semantic intent)
    vector_results = []
    try:
        from langchain_openai import OpenAIEmbeddings
        # If embeddings are available, use vector search
        embeddings = OpenAIEmbeddings()
        query_embedding = embeddings.embed_query(user_input)
        query_vec = np.array([query_embedding], dtype=np.float32)
        distances, indices = _index.search(query_vec, top_k)
        for idx in indices[0]:
            if 0 <= idx < len(_texts):
                vector_results.append(str(_texts[idx]))
    except Exception:
        # Fallback: keyword-only if embeddings are unavailable
        logger.debug("Embeddings unavailable, using keyword-only retrieval")

    # Merge and deduplicate, prioritizing keyword matches
    seen = set()
    combined = []
    for text in keyword_results + vector_results:
        if text not in seen:
            seen.add(text)
            combined.append(text)

    return "\n\n".join(combined[:top_k]) if combined else "No specific context found."


def process_legal_query(user_input: str, history: list[dict[str, str]] | None = None) -> str:
    context = _retrieve_context(user_input)

    # Build messages list with conversation history
    messages = [{"role": "system", "content": SYSTEM_PROMPT.format(context=context)}]

    # Add conversation history (last 6 messages for context window budget)
    if history:
        for msg in history[-6:]:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            if role in ("user", "assistant") and content:
                messages.append({"role": role, "content": content})

    messages.append({"role": "user", "content": user_input})

    # LLM Call via OpenRouter
    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": LLM_MODEL,
        "messages": messages,
        "temperature": LLM_TEMPERATURE,
        "max_tokens": LLM_MAX_TOKENS,
    }

    resp = requests.post(url, headers=headers, json=payload, timeout=30)
    if resp.status_code != 200:
        logger.error(f"OpenRouter API error: HTTP {resp.status_code} — {resp.text[:200]}")
        raise Exception(f"HTTP {resp.status_code}: {resp.text[:200]}")

    return resp.json()["choices"][0]["message"]["content"]