# app.py
import logging
import os
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .ai_features import process_legal_query

logger = logging.getLogger("vakil")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(levelname)s: %(message)s")

app = FastAPI(title="VAKIL Legal Assistant API")

# CORS — allow all for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiting (in-memory, per-IP)
from collections import defaultdict
from time import time
_rate_limit_store: dict[str, list[float]] = defaultdict(list)
RATE_LIMIT_WINDOW = 60        # seconds
RATE_LIMIT_MAX = 30           # requests per window


def _check_rate_limit(client_ip: str) -> None:
    now = time()
    window_start = now - RATE_LIMIT_WINDOW
    _rate_limit_store[client_ip] = [t for t in _rate_limit_store[client_ip] if t > window_start]
    if len(_rate_limit_store[client_ip]) >= RATE_LIMIT_MAX:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please slow down.")
    _rate_limit_store[client_ip].append(now)


# Request models
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="User query")
    history: list[dict[str, str]] = Field(default_factory=list, description="Conversation history")


class ChatResponse(BaseModel):
    response: str
    suggestions: list[str] = []
    typing_duration: float = 0


@app.post("/chat", response_model=ChatResponse)
async def chat(request: Request, body: ChatRequest):
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    try:
        import time as _time
        start = _time.time()
        result = process_legal_query(body.message, history=body.history)
        elapsed = _time.time() - start
        return ChatResponse(
            response=result,
            typing_duration=round(elapsed, 2),
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error processing chat request")
        raise HTTPException(status_code=503, detail="Service temporarily unavailable")


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/")
async def root():
    return {
        "name": "VAKIL Legal Assistant API",
        "status": "running",
        "docs": "/docs",
        "endpoints": ["/chat", "/health"],
    }