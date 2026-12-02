from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database.session import init_db
from app.api.routes_chat import router as chat_router
from app.api.routes_ontology import router as ontology_router
from app.api.routes_profile import router as profile_router
from app.api.routes_auth import router as auth_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize database tables and seed defaults
    print(f"Starting {settings.PROJECT_NAME}...")
    init_db()
    print("Database tables initialized.")
    yield
    print("Shutting down ContextAI backend.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Ontology-Based Context Awareness Using Generative AI Backend API",
    lifespan=lifespan
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(ontology_router, prefix=settings.API_V1_STR)
app.include_router(profile_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {
        "project": "ContextAI – Intelligent Context-Aware AI Assistant",
        "status": "online",
        "docs_url": "/docs",
        "version": "1.0.0"
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "sqlite",
        "ontology": "OWL 2 / RDFLib",
        "reasoning": "OWL-RL",
        "gemini": "configured" if settings.GEMINI_API_KEY else "fallback_mode"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

