---
title: MCP
description: Install components from this registry with your AI coding agent through the shadcn MCP server.
---

The [shadcn MCP server](https://ui.shadcn.com/docs/mcp) lets AI coding agents browse and install registry items for you. Point it at this registry and you can ask for "the button and dialog components", and the agent runs the install.

## Configure the registry

`shadcn init` adds this registry to your project's `components.json` under `registries`. If you set the project up another way, add it yourself:

```json
{
  "registries": {
    "@shadcn-effect": "https://shadcn-effect.dev/r/nova/lucide/{name}.json"
  }
}
```

## Add the MCP server

### Claude Code

Run the shadcn MCP init command, or add the server to `.mcp.json` yourself:

::Command{args="shadcn@latest mcp init --client claude"}

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}
```

### Cursor

Run the shadcn MCP init command, or add the server to `.cursor/mcp.json` yourself:

::Command{args="shadcn@latest mcp init --client cursor"}

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["-y", "shadcn@latest", "mcp"]
    }
  }
}
```

### VS Code

Run the shadcn MCP init command, or add the server to `.vscode/mcp.json` yourself:

::Command{args="shadcn@latest mcp init --client vscode"}

```json
{
  "servers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}
```

## Use it

Once it's configured, prompt your agent naturally:

```text
Show me the components available in the @shadcn-effect registry.
Add the dialog and dropdown-menu components to my project.
```

The agent reads each item's JSON, installs the npm packages, and writes the sources into `components/ui`: the same result as running the CLI yourself.

:::Callout
The MCP server reads the registries from `components.json`. Make sure the `@shadcn-effect` entry above is there before you start your agent.
:::

## Docs for LLMs

Agents that read documentation directly can start from [/llms.txt](/llms.txt), an index of every page, or fetch all of it at once from [/llms-full.txt](/llms-full.txt). Append `.md` to any docs URL for its Markdown, like [/docs/installation.md](/docs/installation.md).
