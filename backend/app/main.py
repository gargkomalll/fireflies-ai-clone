from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import func, select

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import Meeting
from app.routes import action_items, meetings, search


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Create tables automatically on startup
    Base.metadata.create_all(bind=engine)
    # Auto-seed if database is empty (helpful for ephemeral disks in free-tier cloud deploys)
    with SessionLocal() as db:
        count = db.scalar(select(func.count(Meeting.id))) or 0
        if count == 0:
            from seed import seed_database
            seed_database(db)
    yield


app = FastAPI(
    title="Fireflies.ai Clone API",
    version="1.0.0",
    description="Meeting Notes, Interactive Transcripts, AI Summaries & Action Items API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )


@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "Fireflies.ai Clone API",
        "docs": "/docs",
        "health": "/api/health",
        "meetings": "/api/meetings",
    }


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "fireflies-ai-clone-api"}


app.include_router(meetings.router)
app.include_router(action_items.router)
app.include_router(search.router)
