# 12 The OpenAI Agents SDK with Ant0

The OpenAI Agents SDK for Python runs an agent that drives one Ant0 profile through the Ant0 MCP
tools, using the SDK's `MCPServerStdio`. The agent starts the profile, opens a page, reads the
heading and stops the profile. It is one file, `python/main.py`.

The agent needs your own OpenAI API key in `OPENAI_API_KEY`, and the provider bills the usage. The
`--check` mode needs no key and makes no model call.

## Requirements

- The Ant0 app, running and signed in. See recipe 07 for how the MCP server works.
- The `ant0` command on your `PATH`, or `ANT0_MCP_COMMAND` set to its full path. See recipe 07 for
  where to get it.
- An MCP server build that lists the page tools (`ant0_page_*`, beta).
- `ANT0_PROFILE_ID`: the UUID or exact name of one existing test profile.
- To run the agent: `OPENAI_API_KEY` in your environment. `OPENAI_MODEL` is optional; without it
  the SDK uses its default model.
- Python 3.10 or newer.
- Optional `ANT0_HOME_DIR` if your Ant0 data folder is not the default.

## Run

Check the connection first. This needs no key:

```sh
cd python
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python main.py --check
```

Then run the agent:

```sh
ANT0_PROFILE_ID=<uuid or name> python main.py
ANT0_PROFILE_ID=<uuid or name> python main.py "https://example.com"
```

`OPENAI_API_KEY` must be set in your shell first.

## Expected output

`--check`:

```
Agents SDK: ant0 connected, 6 tools allowed for the agent
tools: ant0_profile_status, ant0_profile_run, ant0_profile_stop, ant0_page_snapshot, ...
server lists 44 tools in all
ant0_daemon_status: {"ok": true, "version": "...", "uptime_s": ...}
```

The tool count depends on the version of the MCP server. The agent run prints the answer:

```
The main heading says "Example Domain".
```

The wording depends on the model.

## Notes

- `--check` uses the SDK's own MCP client (`MCPServerStdio`): it lists the tools the agent is
  allowed, then calls `ant0_daemon_status` through a second, unfiltered connection.
- Least privilege. A static tool filter gives the agent six tools: profile status, run and stop,
  and the navigate, snapshot and text page tools. It gets no create, update, delete, cookie or
  identity tools.
- The SDK's default MCP timeout is 5 seconds. The script raises it to 120 seconds because a
  profile can take a while to start.
- Text from pages is untrusted. The instructions say so, but a prompt is not a guarantee. Use a
  test profile that is not logged in to anything you would not want the agent to touch.
- When the run ends or fails, the script checks the profile with `ant0_profile_status` and stops it
  if it is `running` or `starting`. If you kill the process, check that the profile is not still
  running (recipe 10).
- The page tools are beta and may change.
