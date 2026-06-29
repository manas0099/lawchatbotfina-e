# app.py
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .ai_features import process_legal_query
import traceback

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/chat")
async def chat(request: Request):
    try:
        data = await request.json()
        # Accept both field names for compatibility
        message = data.get("user_input") or data.get("message")
        if not message:
            raise HTTPException(status_code=400, detail="Message is required")
        
        response = process_legal_query(message)
        return {"response": response}
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=503, detail="Service temporarily unavailable")

@app.get("/health")
async def health():
    return {"status": "ok"}