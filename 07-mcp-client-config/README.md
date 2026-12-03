# 07 MCP client config

Connects an MCP client to Ant0. The Ant0 MCP server runs on your computer over stdio and talks to
the Ant0 app. You can start it with `ant0 mcp serve --stdio` or with the portable `ant0-mcp`
launcher, or install the `.mcpb` bundle in a client that supports MCP Bundles.

## Requirements

- The Ant0 app, running and signed in. Start it before the client.
- The portable CLI and MCP tools from the [download page](https://ant0.link/download), extracted
  to a folder you keep. The configs below assume `/home/you/Applications/ant0-tools` on Linux and
  `C:\Users\you\Tools\ant0-tools` on Windows. Replace `you` and the paths with your own absolute
  paths. JSON does not expand `~` or environment variables.
- Your Ant0 data folder for `--home`: `~/.local/share/ant0` on Linux (or `$XDG_DATA_HOME/ant0` if you set
  `XDG_DATA_HOME`) and `%LOCALAPPDATA%\Ant0` on Windows, for example `C:\Users\you\AppData\Local\Ant0`.
  Installs from before September 2026 may still use `.ant0` in your home folder.

## Pick a config

| File | Use |
|---|---|
| [`configs/mcpServers.linux.json`](configs/mcpServers.linux.json) | Linux, the `ant0-mcp` launcher |
| [`configs/mcpServers.linux-cli.json`](configs/mcpServers.linux-cli.json) | Linux, `ant0 --home ... mcp serve --stdio` |
| [`configs/mcpServers.windows.json`](configs/mcpServers.windows.json) | Windows, the bundled Node runtime |
| [`configs/copilot.linux.json`](configs/copilot.linux.json), [`configs/copilot.windows.json`](configs/copilot.windows.json) | VS Code with the Copilot harness: `mcpServers` with `"type": "stdio"` and `"tools": ["*"]` |

On Windows, start the bundled `runtime\node.exe` with `lib\ant0-mcp.mjs` as the first argument. A
client that starts programs without a command shell may not be able to run a `.cmd` launcher.

## Where the config goes

| Client | Where |
|---|---|
| Claude Desktop | Edit its config file from Settings, Developer, or install the `.mcpb` bundle (below). Use the `mcpServers` files. |
| Cursor | `~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project. Use the `mcpServers` files. |
| VS Code | For new setups, a `.mcp.json` at the workspace root, or `~/.copilot/mcp-config.json` for all workspaces. Guided setup in VS Code offers the workspace `.mcp.json` only when the setting `chat.mcp.workspaceRootConfig.enabled` is on. Both are keyed `mcpServers`: use the `copilot` files. The command palette entry "MCP: Add Server" can create the user file. `.vscode/mcp.json` with a `servers` key is the deprecated Local harness format, which ends in February 2027, so do not use it for new setups. |
| Claude Code | `claude mcp add ant0 -- /home/you/Applications/ant0-tools/bin/ant0-mcp --home /home/you/.local/share/ant0`, or a `.mcp.json` file in the project with the `mcpServers` content. |
| Windsurf (now Devin Desktop) | `~/.config/devin/mcp_config.json` for the user, or `.devin/mcp_config.json` in a project. Use the `mcpServers` files. The documented paths are for Linux and macOS. The [Devin MCP page](https://docs.devin.ai/desktop/cascade/mcp) does not give a Windows path, so check the app's own MCP settings for where it reads the file on Windows. The old `~/.codeium/windsurf/mcp_config.json` is still imported. |
| Others | Anything that can start a stdio server: set the command to the launcher and the arguments to `--home <your data folder>`. |

Client file locations and menus change between versions. If one of these does not match your
client, check that client's MCP documentation. The server entry itself stays the same.

## The `.mcpb` bundle

The Ant0 MCP repository publishes `ant0-<version>.mcpb` and a `SHA256SUMS` file on its
[releases page](https://github.com/Ant0-Browser/ant0-mcp/releases). Download both, check the
hash, then open the `.mcpb` file in a client that supports MCP Bundles, such as Claude Desktop.
Start the Ant0 app first. Bundles published so far are pre-releases.

## Check your config

This script reads one of the files above, starts the `ant0` server it describes and lists the
tools:

```sh
cd node
npm install
npx tsx list-tools.ts ../configs/mcpServers.linux.json
```

Edit the paths in the file first. You should see a list of tool names, ending with a count.

## Expected output

```
ant0_daemon_status
ant0_licence_status
ant0_profiles_list
...
```

The exact list depends on the version of the MCP server. The page tools (`ant0_page_navigate`,
`ant0_page_snapshot` and others), which recipe 08 uses, are labelled beta in the current release.

## Notes

- `ant0 mcp serve` reads a scoped API key from `--credential-file` or the `ANT0_API_KEY`
  environment variable. It never reads one from stdin, because stdin carries the protocol. Keep
  keys out of the client config.
- Use a key with only the scopes the agent needs. Text and titles that tools read from a page are
  untrusted. Do not let an agent follow instructions found in them.
