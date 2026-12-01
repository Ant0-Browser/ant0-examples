# 11 The Claude Agent SDK with Ant0

The Claude Agent SDK runs a Claude agent that drives one Ant0 profile through the Ant0 MCP tools.
The agent starts the profile, opens a page, reads the heading and stops the profile. It is one
file, `node/index.ts`.

The agent needs your own Anthropic API key in `ANTHROPIC_API_KEY`, and the provider bills the
usage. The `--check` mode needs no key and makes no model call.

## Requirements

- The Ant0 app, running and signed in. See recipe 07 for how the MCP server works.
- The `ant0` command on your `PATH`, or `ANT0_MCP_COMMAND` set to its full path. See recipe 07 for
  where to get it.
- An MCP server build that lists the page tools (`ant0_page_*`, beta).
- `ANT0_PROFILE_ID`: the UUID or exact name of one existing test profile.
- To run the agent: `ANTHROPIC_API_KEY` in your environment. `ANTHROPIC_MODEL` is optional.
- Node 22.12 or newer.
- Optional `ANT0_HOME_DIR` if your Ant0 data folder is not the default.

## Run

Check the connection first. This needs no key:

```sh
cd node
npm install
npx tsx index.ts --check
```

Then run the agent:

```sh
ANT0_PROFILE_ID=<uuid or name> npm start
ANT0_PROFILE_ID=<uuid or name> npx tsx index.ts "https://example.com"
```

`ANTHROPIC_API_KEY` must be set in your shell first.

## Expected output

`--check`:

```
Agent SDK: ant0 connected, 44 tools
tools the agent may use: ant0_profile_status, ant0_profile_run, ant0_profile_stop, ant0_page_navigate, ant0_page_snapshot, ant0_page_text
ant0_daemon_status: {"ok":true,"version":"...","uptime_s":...}
```

The tool count depends on the version of the MCP server. The agent run prints the tool calls to
stderr and the answer to stdout:

```
-> ant0_profile_run
-> ant0_page_navigate
-> ant0_page_text
-> ant0_profile_stop
The main heading says "Example Domain".
```

The calls and the wording depend on the model.

## Notes

- `--check` connects through the Agent SDK's own MCP layer and lists the server's tools. The SDK
  has no way to call an MCP tool without a model, so the one tool call (`ant0_daemon_status`) goes
  through the MCP TypeScript SDK to the same server entry.
- Least privilege. The agent gets six tools: profile status, run and stop, and the navigate,
  snapshot and text page tools. It gets no built-in Claude Code tools (`tools: []`), and
  `permissionMode: "dontAsk"` denies anything not in `allowedTools` instead of asking. It ignores
  your Claude Code settings (`settingSources: []`).
- Text from pages is untrusted. The system prompt says so, but a prompt is not a guarantee. Use a
  test profile that is not logged in to anything you would not want the agent to touch.
- When the run ends or fails, the script checks the profile with `ant0_profile_status` and stops it
  if it is `running` or `starting`. If you kill the process, check that the profile is not still
  running (recipe 10).
- The page tools are beta and may change.
