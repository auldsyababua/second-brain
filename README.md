# JFDI System

A local-first "Just F***ing Do It" task management system powered by Claude Agent SDK.

## Architecture

```
jfdi-system/
├── apps/
│   ├── bridge/            # Next.js: Voice/Text input UI
│   ├── engine/            # Python: The "Brain" using Claude Agent SDK
│   └── dashboard/         # Next.js: Task/Relational CRM view
├── brain/                 # Git-backed Markdown storage
├── mcp-servers/           # Model Context Protocol servers
└── docker-compose.yml     # Local orchestration
```

## Authentication

**CRITICAL**: This system uses the Claude Agent SDK with local session authentication.
No API keys required - it uses your Max subscription via `claude login`.

### Prerequisites

1. Install Claude CLI and authenticate:
   ```bash
   claude login
   claude status  # Verify: Plan: Max
   ```

2. Your session is stored in `~/.claude/` and mounted into containers.

## Quick Start

```bash
# Start all services
docker-compose up

# Or run individually:
cd apps/engine && python -m venv venv && source venv/bin/activate && pip install -r requirements.txt
python main.py
```

## Components

| Component | Tech Stack | Auth Mode |
|-----------|-----------|-----------|
| Bridge | Next.js + Whisper | Local SDK session |
| Engine | Claude Agent SDK | Max Plan (native) |
| Data Layer | Markdown + SQLite | Local filesystem |
| Integrations | MCP Servers | Local tool-calling |
