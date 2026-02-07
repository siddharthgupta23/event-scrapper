from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
  user_id: str = Field(..., description="Unique identifier (phone, Telegram ID, etc.)")
  message: str


class ChatResponse(BaseModel):
  reply: str
  updated_profile: Optional[Dict[str, Any]] = None


class PreferenceProfile(BaseModel):
  genres: List[str] = []
  budget: str | None = None
  time_window: str | None = None
  location: str | None = None
  crowd: str | None = None


class RecommendationRequest(BaseModel):
  user_id: str
  top_k: int = 5


class RecommendedEvent(BaseModel):
  id: str
  title: str
  city: str
  source: str
  score: float
  reason: str


class RecommendationResponse(BaseModel):
  events: List[RecommendedEvent]

