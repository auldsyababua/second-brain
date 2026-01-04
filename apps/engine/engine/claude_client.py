"""
Claude Client - Uses Claude Agent SDK with local session authentication.

CRITICAL: This does NOT use an API key!
It uses the local session from 'claude login' stored in ~/.claude/

This allows using your Max subscription without API costs.
"""

import logging
import subprocess
import json
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


class ClaudeClient:
    """
    Claude Agent SDK client using local session authentication.

    Uses the session created by 'claude login' in ~/.claude/
    No API key required - uses Max subscription.
    """

    def __init__(self):
        self._verify_session()
        logger.info("ClaudeClient initialized with local session auth")

    def _verify_session(self):
        """Verify that a valid Claude session exists."""
        claude_dir = Path.home() / ".claude"

        if not claude_dir.exists():
            raise RuntimeError(
                "No Claude session found. Please run 'claude login' first."
            )

        # Check for session files
        session_files = list(claude_dir.glob("*"))
        if not session_files:
            raise RuntimeError(
                "Claude directory exists but no session found. "
                "Please run 'claude login' to authenticate."
            )

        logger.info(f"Found Claude session at {claude_dir}")

    async def complete(
        self,
        message: str,
        system: Optional[str] = None,
        max_tokens: int = 4096,
    ) -> str:
        """
        Send a message to Claude using the Agent SDK.

        Uses local session - no API key needed!
        """
        # Build the command to use Claude CLI for the completion
        # This leverages the authenticated session
        cmd = ["claude", "--print"]

        if system:
            # Prepend system context to the message
            full_message = f"[System: {system}]\n\nUser: {message}"
        else:
            full_message = message

        try:
            # Use claude CLI which uses the local session
            result = subprocess.run(
                cmd,
                input=full_message,
                capture_output=True,
                text=True,
                timeout=120,
            )

            if result.returncode != 0:
                logger.error(f"Claude CLI error: {result.stderr}")
                raise RuntimeError(f"Claude CLI failed: {result.stderr}")

            return result.stdout.strip()

        except subprocess.TimeoutExpired:
            raise RuntimeError("Claude request timed out")
        except FileNotFoundError:
            raise RuntimeError(
                "Claude CLI not found. Please install it and run 'claude login'"
            )


class ClaudeSDKClient:
    """
    Alternative client using the Claude Agent SDK Python package.

    This is the preferred method when the SDK is available.
    Falls back to CLI-based approach if SDK not installed.
    """

    def __init__(self):
        self._client = None
        self._init_sdk()

    def _init_sdk(self):
        """Initialize the Claude Agent SDK."""
        try:
            # Try to import the SDK
            # The SDK automatically uses local session auth from ~/.claude/
            from claude_agent_sdk import Client

            # No API key passed - uses local session!
            self._client = Client()
            logger.info("Using Claude Agent SDK with local session auth")

        except ImportError:
            logger.warning(
                "claude-agent-sdk not installed. "
                "Falling back to CLI-based approach."
            )
            self._client = None

    async def complete(
        self,
        message: str,
        system: Optional[str] = None,
        max_tokens: int = 4096,
    ) -> str:
        """Send a completion request using the SDK."""
        if self._client is None:
            # Fallback to CLI-based client
            fallback = ClaudeClient()
            return await fallback.complete(message, system, max_tokens)

        # Use the SDK
        response = await self._client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=max_tokens,
            system=system or "",
            messages=[{"role": "user", "content": message}],
        )

        return response.content[0].text
