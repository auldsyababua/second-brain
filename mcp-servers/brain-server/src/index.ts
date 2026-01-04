#!/usr/bin/env node
/**
 * JFDI Brain MCP Server
 *
 * Provides Claude with read/write access to the brain directory.
 * Tools:
 *   - list_tasks: List all tasks
 *   - get_task: Get a specific task
 *   - create_task: Create a new task
 *   - update_task: Update a task
 *   - list_contacts: List all contacts
 *   - search_brain: Search across all brain files
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "fs/promises";
import * as path from "path";
import matter from "gray-matter";
import { glob } from "glob";

// Brain directory - configurable via env
const BRAIN_DIR = process.env.BRAIN_DIR || path.join(process.cwd(), "..", "..", "brain");

const server = new Server(
  {
    name: "jfdi-brain",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// Tool definitions
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "list_tasks",
      description: "List all tasks in the brain with optional status filter",
      inputSchema: {
        type: "object",
        properties: {
          status: {
            type: "string",
            enum: ["todo", "in_progress", "waiting", "done", "cancelled"],
            description: "Filter by task status",
          },
        },
      },
    },
    {
      name: "get_task",
      description: "Get a specific task by ID",
      inputSchema: {
        type: "object",
        properties: {
          id: { type: "string", description: "Task ID" },
        },
        required: ["id"],
      },
    },
    {
      name: "create_task",
      description: "Create a new task",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string", description: "Task title" },
          description: { type: "string", description: "Task description" },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
            default: "medium",
          },
          tags: {
            type: "array",
            items: { type: "string" },
            description: "Task tags",
          },
          due: { type: "string", description: "Due date (ISO format)" },
        },
        required: ["title"],
      },
    },
    {
      name: "update_task",
      description: "Update an existing task",
      inputSchema: {
        type: "object",
        properties: {
          id: { type: "string", description: "Task ID" },
          status: {
            type: "string",
            enum: ["todo", "in_progress", "waiting", "done", "cancelled"],
          },
          priority: {
            type: "string",
            enum: ["low", "medium", "high", "urgent"],
          },
          description: { type: "string" },
        },
        required: ["id"],
      },
    },
    {
      name: "list_contacts",
      description: "List all contacts in the brain",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "search_brain",
      description: "Search across all brain files",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query" },
          type: {
            type: "string",
            enum: ["tasks", "contacts", "notes", "all"],
            default: "all",
          },
        },
        required: ["query"],
      },
    },
  ],
}));

// Tool implementations
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "list_tasks": {
      const tasksDir = path.join(BRAIN_DIR, "tasks");
      const files = await glob("*.md", { cwd: tasksDir, ignore: "_template.md" });
      const tasks = [];

      for (const file of files) {
        const content = await fs.readFile(path.join(tasksDir, file), "utf-8");
        const { data } = matter(content);
        if (!args?.status || data.status === args.status) {
          tasks.push({ file, ...data });
        }
      }

      return { content: [{ type: "text", text: JSON.stringify(tasks, null, 2) }] };
    }

    case "get_task": {
      const tasksDir = path.join(BRAIN_DIR, "tasks");
      const files = await glob(`${args.id}*.md`, { cwd: tasksDir });

      if (files.length === 0) {
        return { content: [{ type: "text", text: `Task ${args.id} not found` }] };
      }

      const content = await fs.readFile(path.join(tasksDir, files[0]), "utf-8");
      const { data, content: body } = matter(content);

      return {
        content: [{ type: "text", text: JSON.stringify({ ...data, body }, null, 2) }],
      };
    }

    case "create_task": {
      const id = Math.random().toString(36).substring(2, 10);
      const now = new Date().toISOString();

      const frontmatter = {
        id,
        title: args.title,
        status: "todo",
        priority: args.priority || "medium",
        created: now,
        updated: now,
        due: args.due || null,
        tags: args.tags || [],
        contacts: [],
        project: null,
      };

      const content = matter.stringify(args.description || "", frontmatter);
      const filename = `${id}-${slugify(args.title)}.md`;
      await fs.writeFile(path.join(BRAIN_DIR, "tasks", filename), content);

      return { content: [{ type: "text", text: `Created task ${id}: ${args.title}` }] };
    }

    case "update_task": {
      const tasksDir = path.join(BRAIN_DIR, "tasks");
      const files = await glob(`${args.id}*.md`, { cwd: tasksDir });

      if (files.length === 0) {
        return { content: [{ type: "text", text: `Task ${args.id} not found` }] };
      }

      const filepath = path.join(tasksDir, files[0]);
      const fileContent = await fs.readFile(filepath, "utf-8");
      const { data, content: body } = matter(fileContent);

      // Update fields
      if (args.status) data.status = args.status;
      if (args.priority) data.priority = args.priority;
      if (args.description !== undefined) {
        const newContent = matter.stringify(args.description, {
          ...data,
          updated: new Date().toISOString(),
        });
        await fs.writeFile(filepath, newContent);
      } else {
        const newContent = matter.stringify(body, {
          ...data,
          updated: new Date().toISOString(),
        });
        await fs.writeFile(filepath, newContent);
      }

      return { content: [{ type: "text", text: `Updated task ${args.id}` }] };
    }

    case "list_contacts": {
      const contactsDir = path.join(BRAIN_DIR, "contacts");
      const files = await glob("*.md", { cwd: contactsDir, ignore: "_template.md" });
      const contacts = [];

      for (const file of files) {
        const content = await fs.readFile(path.join(contactsDir, file), "utf-8");
        const { data } = matter(content);
        contacts.push({ file, ...data });
      }

      return { content: [{ type: "text", text: JSON.stringify(contacts, null, 2) }] };
    }

    case "search_brain": {
      const results = [];
      const dirs =
        args.type === "all"
          ? ["tasks", "contacts", "notes"]
          : [args.type];

      for (const dir of dirs) {
        const dirPath = path.join(BRAIN_DIR, dir);
        try {
          const files = await glob("*.md", { cwd: dirPath, ignore: "_template.md" });

          for (const file of files) {
            const content = await fs.readFile(path.join(dirPath, file), "utf-8");
            if (content.toLowerCase().includes(args.query.toLowerCase())) {
              const { data } = matter(content);
              results.push({ type: dir, file, ...data });
            }
          }
        } catch {
          // Directory may not exist
        }
      }

      return { content: [{ type: "text", text: JSON.stringify(results, null, 2) }] };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Resource handlers for direct file access
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: "brain://tasks",
      name: "All Tasks",
      description: "Access all task files",
      mimeType: "text/markdown",
    },
    {
      uri: "brain://contacts",
      name: "All Contacts",
      description: "Access all contact files",
      mimeType: "text/markdown",
    },
    {
      uri: "brain://notes",
      name: "All Notes",
      description: "Access all note files",
      mimeType: "text/markdown",
    },
  ],
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const uri = request.params.uri;
  const [, type] = uri.split("://");

  const dirPath = path.join(BRAIN_DIR, type);
  const files = await glob("*.md", { cwd: dirPath, ignore: "_template.md" });

  const contents = [];
  for (const file of files) {
    const content = await fs.readFile(path.join(dirPath, file), "utf-8");
    contents.push(`## ${file}\n\n${content}`);
  }

  return {
    contents: [
      {
        uri,
        mimeType: "text/markdown",
        text: contents.join("\n\n---\n\n"),
      },
    ],
  };
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[-\s]+/g, "-")
    .substring(0, 50)
    .replace(/-$/, "");
}

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("JFDI Brain MCP Server running");
}

main().catch(console.error);
