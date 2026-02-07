from __future__ import annotations

import json
from typing import Any, Dict, List

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from .db import get_user_profile
from .llm import get_llm


PREF_SYSTEM_PROMPT = """You are an assistant that helps build a structured profile of a user's event preferences
for Sydney events (music, budget, dates, locations, crowd type, etc.).

You receive:
- the previous structured profile (may be empty)
- the chat history
- the latest user message

Your tasks:
1) Respond conversationally to the user (short, friendly).
2) UPDATE the structured JSON profile to reflect any new or changed preferences.

ALWAYS answer in the following JSON-only format, with two top-level keys:
{
  "reply": "string with what you tell the user",
  "profile": { ... updated preference object ... }
}

Fields to use inside profile (all optional):
- genres: array of strings
- budget: string (e.g. "free", "under_50", "under_100")
- time_window: string (e.g. "weekend_evenings", "weeknights")
- location: string (e.g. "near sydney cbd", "inner west")
- crowd: string (e.g. "family_friendly", "networking", "party")
"""


def _build_history_messages(user_id: str, latest_message: str) -> List:
  history = get_user_profile(user_id=user_id)  # only profile here; chat history tracked separately
  # For simplicity, we don't replay full chat history into the LLM; we rely on
  # the last stored profile plus the current message.
  profile_json = json.dumps(history or {}, ensure_ascii=False)
  return [
    SystemMessage(content=PREF_SYSTEM_PROMPT),
    HumanMessage(
      content=f"Current structured profile JSON:\n{profile_json}\n\n"
      f"User's latest message about their preferences:\n{latest_message}"
    ),
  ]


def update_preferences(user_id: str, message: str) -> Dict[str, Any]:
  """
  Calls the LLM to both reply to the user and produce an updated profile JSON.
  Returns dict with keys: reply (str), profile (dict).
  """
  llm = get_llm()
  messages = _build_history_messages(user_id=user_id, latest_message=message)
  ai_msg: AIMessage = llm.invoke(messages)  # type: ignore[assignment]

  raw = ai_msg.content if isinstance(ai_msg.content, str) else str(ai_msg.content)
  try:
    parsed = json.loads(raw)
  except json.JSONDecodeError:
    # Fallback: if model didn't follow JSON instruction, wrap in minimal structure.
    parsed = {"reply": raw, "profile": get_user_profile(user_id) or {}}
  reply = parsed.get("reply", raw)
  profile = parsed.get("profile") or {}
  if not isinstance(profile, dict):
    profile = {}
  return {"reply": reply, "profile": profile}

