import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "ContextAI – Intelligent Context-Aware AI Assistant"
    API_V1_STR: str = "/api"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    DATABASE_URL: str = f"sqlite:///{BASE_DIR}/contextai.db"
    ONTOLOGY_PATH: str = str(BASE_DIR / "app" / "ontology" / "context_ontology.ttl")
    SPACY_MODEL: str = "en_core_web_sm"

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()

