"""Data models for the JFDI Engine."""

from datetime import datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class InputType(str, Enum):
    """Type of input from The Bridge."""
    TEXT = "text"
    VOICE = "voice"


class Priority(str, Enum):
    """Task priority levels."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class TaskStatus(str, Enum):
    """Task status."""
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    WAITING = "waiting"
    DONE = "done"
    CANCELLED = "cancelled"


class BridgeInput(BaseModel):
    """Input received from The Bridge UI."""
    content: str = Field(..., description="The user's input text or transcribed voice")
    input_type: InputType = Field(default=InputType.TEXT)
    context: Optional[dict] = Field(default=None, description="Additional context")
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ExtractedTask(BaseModel):
    """A task extracted by Claude from user input."""
    title: str
    description: Optional[str] = None
    priority: Priority = Priority.MEDIUM
    due_date: Optional[datetime] = None
    tags: list[str] = Field(default_factory=list)
    related_contacts: list[str] = Field(default_factory=list)
    project: Optional[str] = None


class TaskResponse(BaseModel):
    """Response after processing input."""
    success: bool
    message: str
    tasks_created: list[str] = Field(default_factory=list)
    raw_interpretation: Optional[str] = None


class TaskMetadata(BaseModel):
    """YAML frontmatter for task markdown files."""
    id: str
    title: str
    status: TaskStatus = TaskStatus.TODO
    priority: Priority = Priority.MEDIUM
    created: datetime
    updated: datetime
    due: Optional[datetime] = None
    tags: list[str] = Field(default_factory=list)
    contacts: list[str] = Field(default_factory=list)
    project: Optional[str] = None
