import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass
class Settings:
  mongo_uri: str = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017/event_recommendation_assistant")
  mongo_db: str = os.getenv("MONGO_DB", "event_recommanedation_assistant")
  events_collection: str = os.getenv("EVENTS_COLLECTION", "events")
  llm_model: str = os.getenv("LLM_MODEL", "llama3")
  ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
  vector_dir: str = os.getenv("VECTOR_DIR", "./chroma-events")


settings = Settings()

