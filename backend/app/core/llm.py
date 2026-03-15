from typing import Literal

from langchain_core.language_models import BaseChatModel

from app.core.config import settings

# Model overrides per role for providers that offer tiered models
_GROQ_MODELS = {
    "fast": "llama-3.1-8b-instant",
    "smart": "llama-3.3-70b-versatile",
}
_GEMINI_MODELS = {
    "fast": "gemini-1.5-flash",
    "smart": "gemini-1.5-flash",  # flash is already good; pro is paid
}


def get_llm(role: Literal["fast", "smart"]) -> BaseChatModel:
    provider = settings.llm_provider.lower()

    if provider == "ollama":
        from langchain_ollama import ChatOllama
        return ChatOllama(model=settings.llm_model, temperature=0)

    if provider == "groq":
        from langchain_groq import ChatGroq
        model = _GROQ_MODELS.get(role, settings.llm_model)
        return ChatGroq(model=model, api_key=settings.llm_api_key, temperature=0)

    if provider == "gemini":
        from langchain_google_genai import ChatGoogleGenerativeAI
        model = _GEMINI_MODELS.get(role, settings.llm_model)
        return ChatGoogleGenerativeAI(model=model, google_api_key=settings.llm_api_key, temperature=0)

    raise ValueError(f"Unknown LLM_PROVIDER '{provider}'. Use: ollama | groq | gemini")
