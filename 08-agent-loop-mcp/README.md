# 08 A small agent loop over MCP

A model drives one Ant0 profile through the Ant0 MCP tools, in one file. The loop
connects to the MCP server, passes the tools to the model, runs the tool calls the model asks for
and repeats until the model answers or the step limit (12) is reached.

It uses no key in code. The model call needs `ANTHROPIC_API_KEY` in the environment, and the model
name comes from `ANTHROPIC_MODEL`. To use another provider, replace the one `messages.create`
call and the tool format.

## Requirements

- The Ant0 app, running and signed in.
- The `ant0` command on your `PATH`, or `ANT0_MCP_COMMAND` set to its full path. See recipe 07 for
  where to get it.
- An MCP server build that lists the page tools (`ant0_page_*`). The page tools are beta. The
  loop exits with a message if none are listed. Run recipe 07's `list-tools.ts` to see what yours
  lists.
- `ANT0_PROFILE_ID`: the UUID of one existing test profile. The MCP tools take UUIDs, not names.
- `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` in the environment. API usage is billed by the
  provider.
- Node 22.12 or newer.
- Optional `ANT0_HOME_DIR` if your Ant0 data folder is not the default.

## Run

```sh
cd node
npm install
ANT0_PROFILE_ID=<uuid> ANTHROPIC_MODEL=<model id> npm start
ANT0_PROFILE_ID=<uuid> ANTHROPIC_MODEL=<model id> npx tsx index.ts "Open https://example.com and read the heading."
```

`ANTHROPIC_API_KEY` must be set in your shell first.

## Expected output

The tool calls go to stderr, and the answer goes to stdout:

```
tools: ant0_profile_detail, ant0_profile_status, ant0_profile_run, ...
-> ant0_profile_run
-> ant0_page_navigate
-> ant0_page_text
-> ant0_profile_stop
The page title is "Example Domain".
```

The calls and the wording depend on the model.

## Notes

- Least privilege. The loop passes only read, run, stop and page tools to the model. It leaves out
  the profile listing and the create, update, delete, cookie and identity tools. The page tools are
  beta and may change.
- The loop refuses any tool call that names a profile other than `ANT0_PROFILE_ID`, and any call
  that passes `conflict_profile_id`, in code and not only in the prompt. If a run result names a
  different profile than `ANT0_PROFILE_ID`, the loop stops that profile and fails the call.
- If the model has not answered after 12 steps, the loop prints a message, stops the profile and exits with a non-zero code.
- Text from pages is untrusted. The system prompt says so, but a prompt is not a guarantee. Keep
  the tool list and the profile narrow, and do not give the agent a profile that is logged in to
  anything you would not want it to touch.
- When the loop finishes or fails, it always tries to stop `ANT0_PROFILE_ID`. It first calls
  `ant0_profile_status` and stops the profile only if it is `running` or `starting`. If the state
  cannot be read, the loop says so and exits non-zero. A failed stop is logged without skipping the
  MCP shutdown. If you
  kill the process, check that the profile is not still running (recipe 10).
