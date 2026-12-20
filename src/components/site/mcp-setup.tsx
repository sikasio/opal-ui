"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl } from "@/registry/opal/segmented-control";
import { CodeBlock } from "@/app/components/code-block";
import { MCP_URL } from "@/lib/site";
import { Sparkle } from "@phosphor-icons/react";
import { ClaudeCodeLogo, ClaudeLogo, CursorLogo, OpenAiLogo, VsCodeLogo } from "./brand-logos";

export interface ClientSetup {
  id: string;
  label: string;
  icon: ReactNode;
  steps: string;
  file?: string;
  code: string;
}

/** How to connect the Opal MCP in each AI app. */
export const clientSetups: ClientSetup[] = [
  { id: "claude-code", icon: <ClaudeCodeLogo />, label: "Claude Code", steps: "Run this once in your terminal. Every Claude Code session can then use Opal.", file: "terminal", code: `claude mcp add --transport http opal-ui ${MCP_URL}` },
  { id: "claude-app", icon: <ClaudeLogo />, label: "Claude app", steps: "In Claude, open Settings, then Connectors, choose Add custom connector, name it Opal UI and paste this address.", file: "connector URL", code: MCP_URL },
  { id: "cursor", icon: <CursorLogo />, label: "Cursor", steps: "Add this to your project, or to ~/.cursor/mcp.json for every project.", file: ".cursor/mcp.json", code: JSON.stringify({ mcpServers: { "opal-ui": { url: MCP_URL } } }, null, 2) },
  { id: "vscode", icon: <VsCodeLogo />, label: "VS Code", steps: "Add this to your project. Copilot chat in agent mode picks it up.", file: ".vscode/mcp.json", code: JSON.stringify({ servers: { "opal-ui": { type: "http", url: MCP_URL } } }, null, 2) },
  { id: "codex", icon: <OpenAiLogo />, label: "Codex", steps: "Add this to your Codex config.", file: "~/.codex/config.toml", code: `[mcp_servers.opal-ui]\nurl = "${MCP_URL}"` },
  { id: "chatgpt", icon: <OpenAiLogo />, label: "ChatGPT", steps: "In ChatGPT settings, turn on developer mode under Apps and Connectors, create a connector named Opal UI and paste this address.", file: "connector URL", code: MCP_URL },
  { id: "skill", icon: <Sparkle weight="fill" className="text-primary" />, label: "Skill", steps: "No MCP support? Install the Opal skill instead. It carries the same rules and component guides.", file: "terminal", code: "npx skills add sikasio/opal-ui" },
];

export function McpSetup() {
  const [id, setId] = useState(clientSetups[0].id);
  const c = clientSetups.find((x) => x.id === id) ?? clientSetups[0];
  return (
    <div className="grid gap-3">
      <div className="thin-scroll -mx-1 overflow-x-auto px-1 pb-1">
        <SegmentedControl label="AI app" size="sm" value={id} onChange={setId} segments={clientSetups.map((x) => ({ value: x.id, label: x.label, icon: x.icon }))} />
      </div>
      <p className="text-sm text-muted-foreground text-pretty">{c.steps}</p>
      <CodeBlock title={c.file} code={c.code} />
    </div>
  );
}
