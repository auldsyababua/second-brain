"""Brain Manager - Git-backed Markdown storage."""

import logging
from datetime import datetime
from pathlib import Path
from typing import Optional
import uuid

import frontmatter
import yaml

from .models import TaskMetadata, TaskStatus, Priority

logger = logging.getLogger(__name__)


class BrainManager:
    """Manages the brain directory - git-backed markdown files with YAML frontmatter."""

    def __init__(self, brain_dir: Path):
        self.brain_dir = Path(brain_dir)
        self.tasks_dir = self.brain_dir / "tasks"
        self.contacts_dir = self.brain_dir / "contacts"
        self.notes_dir = self.brain_dir / "notes"

        # Ensure directories exist
        for dir_path in [self.tasks_dir, self.contacts_dir, self.notes_dir]:
            dir_path.mkdir(parents=True, exist_ok=True)

        logger.info(f"BrainManager initialized at {self.brain_dir}")

    def create_task(
        self,
        title: str,
        description: str = "",
        priority: Priority = Priority.MEDIUM,
        due_date: Optional[datetime] = None,
        tags: list[str] = None,
        contacts: list[str] = None,
        project: Optional[str] = None,
    ) -> str:
        """Create a new task as a markdown file with YAML frontmatter."""
        task_id = str(uuid.uuid4())[:8]
        now = datetime.utcnow()

        metadata = TaskMetadata(
            id=task_id,
            title=title,
            status=TaskStatus.TODO,
            priority=priority,
            created=now,
            updated=now,
            due=due_date,
            tags=tags or [],
            contacts=contacts or [],
            project=project,
        )

        # Create markdown content with frontmatter
        post = frontmatter.Post(description)
        post.metadata = metadata.model_dump(mode="json", exclude_none=True)

        # Write to file
        filename = f"{task_id}-{self._slugify(title)}.md"
        filepath = self.tasks_dir / filename

        with open(filepath, "w") as f:
            f.write(frontmatter.dumps(post))

        logger.info(f"Created task: {task_id} - {title}")
        return task_id

    def get_task(self, task_id: str) -> Optional[dict]:
        """Get a task by ID."""
        for filepath in self.tasks_dir.glob("*.md"):
            if filepath.name.startswith(task_id):
                return self._read_task_file(filepath)
        return None

    def list_tasks(self, status: Optional[TaskStatus] = None) -> list[dict]:
        """List all tasks, optionally filtered by status."""
        tasks = []
        for filepath in sorted(self.tasks_dir.glob("*.md")):
            task = self._read_task_file(filepath)
            if task:
                if status is None or task.get("status") == status.value:
                    tasks.append(task)
        return tasks

    def update_task(self, task_id: str, updates: dict) -> bool:
        """Update a task's metadata or content."""
        for filepath in self.tasks_dir.glob("*.md"):
            if filepath.name.startswith(task_id):
                post = frontmatter.load(filepath)
                post.metadata.update(updates)
                post.metadata["updated"] = datetime.utcnow().isoformat()

                with open(filepath, "w") as f:
                    f.write(frontmatter.dumps(post))

                logger.info(f"Updated task: {task_id}")
                return True
        return False

    def _read_task_file(self, filepath: Path) -> Optional[dict]:
        """Read a task markdown file and return its data."""
        try:
            post = frontmatter.load(filepath)
            return {
                **post.metadata,
                "content": post.content,
                "filepath": str(filepath),
            }
        except Exception as e:
            logger.error(f"Error reading {filepath}: {e}")
            return None

    def _slugify(self, text: str) -> str:
        """Convert text to a URL-friendly slug."""
        import re
        text = text.lower()
        text = re.sub(r"[^\w\s-]", "", text)
        text = re.sub(r"[-\s]+", "-", text)
        return text[:50].strip("-")
