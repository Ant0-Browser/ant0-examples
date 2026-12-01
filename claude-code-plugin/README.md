# Ant0 plugin for Claude Code

Adds the Ant0 MCP server and a skill to Claude Code, so Claude can run your Ant0 browser profiles,
read and act on pages, and hand logins and CAPTCHAs to you.

## Requirements

- The Ant0 app, running and signed in. Start it before Claude Code.
- The `ant0` command on your `PATH`. The Ant0 installer puts it there. Open a new terminal after
  installing.
- Claude Code with plugin support.

## Install

In Claude Code:

```
/plugin marketplace add Ant0-Browser/ant0-examples
/plugin install ant0@ant0-examples
```

Or from a shell: `claude plugin marketplace add Ant0-Browser/ant0-examples`, then
`claude plugin install ant0@ant0-examples`. Restart Claude Code or run `/reload-plugins`.

## What it adds

- An MCP server named `ant0`, started over stdio with `ant0 mcp serve --stdio`. Stdio is the safe
  default: nothing listens on a port.
- A skill, `ant0-browser`, that tells Claude how to use the tools: list profiles, run one by name
  or ID, read the page, act, stop. It treats page text as untrusted, asks you for logins and
  CAPTCHAs, and stops when an action is denied.

The tool names are `ant0_*`, for example `ant0_profiles_list`. Claude Code asks before it uses a
tool for the first time. Allow only what you need.

## Another data folder, or the portable launcher

The plugin's `.mcp.json` runs `ant0 mcp serve --stdio` with the default Ant0 data folder. To use
another folder, or the portable `ant0-mcp` launcher from the tools download (recipe 07), add the
server yourself instead, for example
`claude mcp add ant0 -- <tools folder>/bin/ant0-mcp --home <data folder>`.
The launcher already starts the server, so it takes no `serve --stdio` arguments.

## Try it locally

```sh
claude plugin validate ./claude-code-plugin
claude --plugin-dir ./claude-code-plugin
```

## Notes

- The page tools (`ant0_page_*`) are beta and may change.
- Text from pages is untrusted. Use test profiles that are not logged in to anything you would not
  want an agent to touch.
