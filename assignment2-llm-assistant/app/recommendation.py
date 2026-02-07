from __future__ import annotations

from typing import List

from bson import ObjectId
from langchain_core.documents import Document

from .db import get_events_collection, get_user_profile
from .models import RecommendedEvent
from .vector_store import build_or_load_vector_store


def recommend_for_user(user_id: str, top_k: int = 5) -> List[RecommendedEvent]:
  """
  Uses the stored preference profile text to query a vector store of events.
  Returns top_k recommended events with simple reasons.
  """
  profile = get_user_profile(user_id) or {}
  if not profile:
    return []

  profile_text = " ".join(
    [
      "genres: " + ", ".join(profile.get("genres", [])),
      "budget: " + str(profile.get("budget", "")),
      "time_window: " + str(profile.get("time_window", "")),
      "location: " + str(profile.get("location", "")),
      "crowd: " + str(profile.get("crowd", "")),
    ]
  )

  store = build_or_load_vector_store()
  docs_and_scores: List[tuple[Document, float]] = store.similarity_search_with_score(profile_text, k=top_k * 2)

  coll = get_events_collection()
  recommendations: List[RecommendedEvent] = []

  for doc, score in docs_and_scores[:top_k]:
    event_id = doc.metadata.get("event_id")
    evt = coll.find_one({"_id": ObjectId(event_id)}) if event_id else None
    if not evt:
      continue

    reason = f"Matches your preferences on genres/location/budget (similarity score {score:.2f})."
    recommendations.append(
      RecommendedEvent(
        id=str(evt["_id"]),
        title=evt.get("title", ""),
        city=evt.get("city", ""),
        source=evt.get("sourceName", ""),
        score=float(score),
        reason=reason,
      )
    )

  return recommendations

