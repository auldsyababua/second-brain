#!/usr/bin/env python3
"""
JFDI Engine - The Brain

Uses Claude Agent SDK with local session authentication (Max subscription).
NO API KEY REQUIRED - uses ~/.claude/ session from 'claude login'.
"""

import asyncio
import logging
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from engine.processor import TaskProcessor
from engine.brain import BrainManager
from engine.models import BridgeInput, TaskResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Brain directory (git-backed markdown storage)
BRAIN_DIR = Path(__file__).parent.parent.parent / "brain"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize components on startup."""
    logger.info("🧠 JFDI Engine starting...")
    logger.info(f"📁 Brain directory: {BRAIN_DIR}")

    # Initialize brain manager
    app.state.brain = BrainManager(BRAIN_DIR)

    # Initialize task processor with Claude Agent SDK
    # Uses local session auth - no API key needed!
    app.state.processor = TaskProcessor(app.state.brain)

    logger.info("✅ Engine ready - using Claude Agent SDK (Max subscription)")
    yield
    logger.info("🛑 JFDI Engine shutting down...")


app = FastAPI(
    title="JFDI Engine",
    description="Task processing brain using Claude Agent SDK",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "auth": "local_session"}


@app.post("/process", response_model=TaskResponse)
async def process_input(input_data: BridgeInput):
    """
    Process input from The Bridge and create structured tasks.

    Uses Claude Agent SDK to understand intent and create markdown tasks.
    """
    try:
        processor: TaskProcessor = app.state.processor
        result = await processor.process(input_data)
        return result
    except Exception as e:
        logger.error(f"Processing error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/tasks")
async def list_tasks():
    """List all tasks from the brain."""
    brain: BrainManager = app.state.brain
    return {"tasks": brain.list_tasks()}


@app.get("/tasks/{task_id}")
async def get_task(task_id: str):
    """Get a specific task."""
    brain: BrainManager = app.state.brain
    task = brain.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
