import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database.connection import create_tables
from app.routes import auth, documents, chat, summary, quiz


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    os.makedirs(settings.FAISS_INDEX_DIR, exist_ok=True)
    create_tables()
    yield
    # Shutdown (cleanup if needed)


app = FastAPI(
    title="DocuMind AI — Document Intelligence Platform",
    description="RAG-powered PDF intelligence using HuggingFace Embeddings, FAISS, and Groq/LLaMA",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(summary.router)
app.include_router(quiz.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": "DocuMind AI",
        "version": "1.0.0",
        "demo_mode": settings.DEMO_MODE,
    }


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "DocuMind AI API",
        "docs": "/docs",
        "health": "/api/health",
    }
