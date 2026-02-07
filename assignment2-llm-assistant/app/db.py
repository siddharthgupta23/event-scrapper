from typing import Any, Dict

from pymongo import MongoClient

from .config import settings

_client: MongoClient | None = None


def get_client() -> MongoClient:
  global _client
  if _client is None:
    _client = MongoClient(settings.mongo_uri)
  return _client


def get_events_collection():
  client = get_client()
  return client[settings.mongo_db][settings.events_collection]


def get_users_collection():
  client = get_client()
  return client[settings.mongo_db]["assistant_users"]


def upsert_user_profile(user_id: str, profile: Dict[str, Any]) -> None:
  coll = get_users_collection()
  coll.update_one({"userId": user_id}, {"$set": {"profile": profile}}, upsert=True)


def get_user_profile(user_id: str) -> Dict[str, Any] | None:
  coll = get_users_collection()
  doc = coll.find_one({"userId": user_id})
  return doc.get("profile") if doc else None


def append_chat_message(user_id: str, role: str, content: str) -> None:
  coll = get_users_collection()
  coll.update_one(
    {"userId": user_id},
    {
      "$setOnInsert": {"userId": user_id, "profile": {}},
      "$push": {"history": {"role": role, "content": content}},
    },
    upsert=True,
  )


def get_chat_history(user_id: str) -> list[Dict[str, str]]:
  coll = get_users_collection()
  doc = coll.find_one({"userId": user_id})
  return doc.get("history", []) if doc else []

