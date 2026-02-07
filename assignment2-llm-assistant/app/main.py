from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import append_chat_message, upsert_user_profile
from .models import ChatRequest, ChatResponse, RecommendationRequest, RecommendationResponse
from .preferences import update_preferences
from .recommendation import recommend_for_user

app = FastAPI(
  title="Event Recommendation Assistant (Assignment 2)",
  description="LLM-powered assistant that recommends Sydney events based on user preferences.",
)

app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_methods=["*"],
  allow_headers=["*"],
)


@app.get("/health")
def health():
  return {"ok": True, "mongo_uri": settings.mongo_uri}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
  """
  Main chat endpoint. This could be wired to WhatsApp / Telegram webhooks.
  - Stores the user's message.
  - Calls the LLM to update structured preferences and craft a reply.
  """
  append_chat_message(user_id=req.user_id, role="user", content=req.message)
  result = update_preferences(user_id=req.user_id, message=req.message)
  reply = result["reply"]
  profile = result["profile"]

  if profile:
    upsert_user_profile(user_id=req.user_id, profile=profile)
    append_chat_message(user_id=req.user_id, role="assistant_profile", content=str(profile))

  append_chat_message(user_id=req.user_id, role="assistant", content=reply)
  return ChatResponse(reply=reply, updated_profile=profile)


@app.post("/recommendations", response_model=RecommendationResponse)
def recommendations(req: RecommendationRequest):
  """
  Returns top-N recommended Sydney events for the user, based on their stored preferences.
  """
  events = recommend_for_user(user_id=req.user_id, top_k=req.top_k)
  return RecommendationResponse(events=events)


if __name__ == "__main__":
  import uvicorn

  uvicorn.run("app.main:app", host="0.0.0.0", port=8001, reload=True)

