from langchain_community.chat_models import ChatOllama

from .config import settings


def get_llm() -> ChatOllama:
  """
  Returns an open-source LLM client (via Ollama) for chat + reasoning.
  You must have Ollama running locally with the configured model, e.g.:
      ollama pull llama3
  """
  return ChatOllama(
    model=settings.llm_model,
    base_url=settings.ollama_base_url,
    temperature=0.3,
  )

