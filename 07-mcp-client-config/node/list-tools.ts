// Check an MCP config: start the "ant0" server it describes and list its tools.
//   tsx list-tools.ts ../configs/mcpServers.linux.json
import { readFile } from "node:fs/promises";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const file = process.argv[2];
if (!file) throw new Error("Usage: list-tools.ts <config.json>");

// Both shapes are accepted: { mcpServers: { ant0 } } and { servers: { ant0 } } (the
// deprecated VS Code `.vscode/mcp.json` format).
const config = JSON.parse(await readFile(file, "utf8")) as {
  mcpServers?: Record<string, { command: string; args?: string[] }>;
  servers?: Record<string, { command: string; args?: string[] }>;
};
const entry = (config.mcpServers ?? config.servers)?.ant0;
if (!entry) throw new Error("No ant0 server in the config");

const client = new Client({ name: "ant0-examples", version: "0.0.0" });
await client.connect(new StdioClientTransport({ command: entry.command, args: entry.args ?? [] }));
try {
  const { tools } = await client.listTools();
  for (const tool of tools) console.log(tool.name);
  console.log(`${tools.length} tools`);
} finally {
  await client.close();
}
