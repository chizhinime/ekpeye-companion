"""Minimal FastAPI scaffold. The browser MVP works without this backend."""
from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import List, Optional

app = FastAPI(title="Ekpeye Companion API", version="0.1.0")

class Phrase(BaseModel):
    english: str
    ekpeye: str
    context: Optional[str] = None
    keywords: List[str] = Field(default_factory=list)
    audio_url: Optional[str] = None
    reviewed_by_speaker: bool = False

class PracticeRequest(BaseModel):
    learner_message: str
    community_variety: str = "family-community"
    level: str = "beginner"

@app.get("/health")
def health():
    return {"status": "ok", "service": "ekpeye-companion"}

@app.post("/practice")
def practice(payload: PracticeRequest):
    # TODO: retrieve only reviewed phrases from PostgreSQL, then call an LLM.
    # Never let the model invent a phrase when retrieval has no verified match.
    return {
        "status": "needs_verified_phrase",
        "learner_message": payload.learner_message,
        "message": (
            "No verified Ekpeye match is available yet. "
            "Ask a fluent community speaker to validate the expression."
        )
    }

@app.post("/phrases")
def add_phrase(phrase: Phrase):
    # TODO: persist to Supabase/PostgreSQL after reviewer authentication.
    if not phrase.reviewed_by_speaker:
        return {"status": "rejected", "reason": "A fluent-speaker review is required."}
    return {"status": "accepted_for_prototype", "phrase": phrase}
