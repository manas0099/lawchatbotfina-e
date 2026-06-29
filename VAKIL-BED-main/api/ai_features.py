# ai_features.py
import os
import faiss
import pickle
import requests
from dotenv import load_dotenv

load_dotenv()

# Config
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VECTOR_STORE_PATH = os.path.join(PROJECT_ROOT, "ipc_vector_db")

# FAISS and Docstore Loading
def load_vector_store():
    index_path = os.path.join(VECTOR_STORE_PATH, "index.faiss")
    pkl_path = os.path.join(VECTOR_STORE_PATH, "index.pkl")
    if not os.path.exists(index_path) or not os.path.exists(pkl_path):
        raise FileNotFoundError("FAISS index files not found.")
    index = faiss.read_index(index_path)
    with open(pkl_path, "rb") as f:
        data = pickle.load(f)
        docstore = data[0]
        # Extract raw texts from LangChain's InMemoryDocstore or list
        if hasattr(docstore, "_dict"):
            texts = [doc.page_content for doc in docstore._dict.values()]
        elif isinstance(docstore, dict):
            texts = [doc.page_content for doc in docstore.values()]
        else:
            texts = docstore 
    return index, texts

_index, _texts = load_vector_store()

SYSPROMPT = (
    "You are VAKIL, an expert Indian legal assistant. "
    "Answer questions about BNS (Bharatiya Nyaya Sanhita) and IPC (Indian Penal Code). "
    "Always cite specific section numbers when applicable. "
    "Use simple, easy-to-understand language. "
    "If you are unsure, say so honestly. "
    "Keep answers concise (3-6 sentences).\n\n"
    "Relevant legal context:\n{context}"
)

def process_legal_query(user_input: str) -> str:
    # Retrieval (Keyword search for speed <3s and reliability)
    keywords = user_input.lower().split()
    relevant = []
    for t in _texts:
        if any(k in t.lower() for k in keywords):
            relevant.append(str(t))
            if len(relevant) >= 4: break
    context = "\n\n".join(relevant)

    # LLM Call via OpenRouter (Gemini 2.0 Flash) - REST
    url = "https://openrouter.ai/api/v1/chat/completions"
    headers = {"Authorization": f"Bearer {OPENROUTER_API_KEY}"}
    payload = {
        "model": "google/gemini-2.5-flash",
        "messages": [
            {"role": "system", "content": SYSPROMPT.format(context=context)},
            {"role": "user", "content": user_input}
        ],
        "temperature": 0.1,
        "max_tokens": 512
    }
    resp = requests.post(url, headers=headers, json=payload, timeout=30)
    if resp.status_code != 200:
        raise Exception(f"HTTP {resp.status_code}: {resp.text[:200]}")
    
    return resp.json()["choices"][0]["message"]["content"]
