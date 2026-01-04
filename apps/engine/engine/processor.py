"""Task Processor - Uses Claude Agent SDK for intent understanding."""

import json
import logging
from typing import Optional

from .brain import BrainManager
from .models import BridgeInput, TaskResponse, ExtractedTask, Priority
from .claude_client import ClaudeClient

logger = logging.getLogger(__name__)


TASK_EXTRACTION_PROMPT = """You are a task extraction assistant for the JFDI (Just F***ing Do It) system.

Analyze the user's input and extract actionable tasks. For each task, identify:
- title: A clear, actionable task title
- description: Additional details (optional)
- priority: low, medium, high, or urgent
- due_date: If mentioned (ISO format)
- tags: Relevant categories
- related_contacts: Any people mentioned
- project: If part of a larger project

Respond with a JSON object containing:
{
    "interpretation": "Brief summary of what the user wants",
    "tasks": [
        {
            "title": "...",
            "description": "...",
            "priority": "medium",
            "tags": ["..."],
            "related_contacts": ["..."],
            "project": null
        }
    ]
}

If no actionable tasks are found, return an empty tasks array with an interpretation explaining why.
"""


class TaskProcessor:
    """Processes Bridge inputs using Claude Agent SDK to extract and create tasks."""

    def __init__(self, brain: BrainManager):
        self.brain = brain
        # Initialize Claude client - uses local session auth!
        self.claude = ClaudeClient()
        logger.info("TaskProcessor initialized with Claude Agent SDK")

    async def process(self, input_data: BridgeInput) -> TaskResponse:
        """Process input and create tasks in the brain."""
        logger.info(f"Processing input: {input_data.content[:100]}...")

        try:
            # Use Claude to understand and extract tasks
            extraction = await self._extract_tasks(input_data.content)

            if not extraction:
                return TaskResponse(
                    success=False,
                    message="Failed to process input",
                )

            tasks_created = []
            for task_data in extraction.get("tasks", []):
                task = ExtractedTask(**task_data)
                task_id = self.brain.create_task(
                    title=task.title,
                    description=task.description or "",
                    priority=task.priority,
                    due_date=task.due_date,
                    tags=task.tags,
                    contacts=task.related_contacts,
                    project=task.project,
                )
                tasks_created.append(task_id)

            return TaskResponse(
                success=True,
                message=f"Created {len(tasks_created)} task(s)",
                tasks_created=tasks_created,
                raw_interpretation=extraction.get("interpretation"),
            )

        except Exception as e:
            logger.error(f"Processing error: {e}")
            return TaskResponse(
                success=False,
                message=str(e),
            )

    async def _extract_tasks(self, content: str) -> Optional[dict]:
        """Use Claude Agent SDK to extract tasks from content."""
        try:
            response = await self.claude.complete(
                system=TASK_EXTRACTION_PROMPT,
                message=content,
            )

            # Parse JSON response
            return json.loads(response)

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Claude response as JSON: {e}")
            return None
        except Exception as e:
            logger.error(f"Claude API error: {e}")
            raise
