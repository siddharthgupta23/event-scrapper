from __future__ import annotations

from pathlib import Path
from typing import List

from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document

from .config import settings
from .db import get_events_collection

_store: Chroma | None = None


def get_embeddings():
  # Small, open-source sentence transformer model
  return HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")


def build_or_load_vector_store() -> Chroma:
  """
  Lazily builds (or loads) a Chroma vector store over events from MongoDB.
  Embeds title + description + category + tags for semantic matching.
  """
  global _store
  if _store is not None:
    return _store

  persist_dir = Path(settings.vector_dir)
  persist_dir.mkdir(parents=True, exist_ok=True)

  embeddings = get_embeddings()

  if any(persist_dir.iterdir()):
    _store = Chroma(persist_directory=str(persist_dir), embedding_function=embeddings)
    return _store

  # Build from events collection
  coll = get_events_collection()
  docs: List[Document] = []
  for evt in coll.find({"city": "Sydney"}):
    text_parts = [
      evt.get("title", ""),
      evt.get("description", ""),
      evt.get("category", ""),
      " ".join(evt.get("tags", [])),
    ]
    text = "\n".join(p for p in text_parts if p)
    if not text.strip():
      continue
    meta = {
      "event_id": str(evt.get("_id")),
      "title": evt.get("title", ""),
      "city": evt.get("city", ""),
      "source": evt.get("sourceName", ""),
    }
    docs.append(Document(page_content=text, metadata=meta))

  _store = Chroma.from_documents(
    documents=docs,
    embedding=embeddings,
    persist_directory=str(persist_dir),
  )
  _store.persist()
  return _store

