<p align="center">
  <a href="https://ant0.link"><img src=".github/assets/banner.png" alt="Ant0 examples" width="100%"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licence" src="https://img.shields.io/badge/licence-MIT--0-49d158?labelColor=131714"></a>
  <a href="https://docs.ant0.link"><img alt="Docs" src="https://img.shields.io/badge/docs-docs.ant0.link-49d158?labelColor=131714"></a>
</p>

# ant0-examples

**Recipes for common jobs with Ant0, a browser for automation and agents.**

Each folder is one job, start to finish, with its own README. Only features that ship today.

> Part of [Ant0](https://ant0.link), a browser for automation and agents. This code talks to the Ant0
> app on your computer. The app is free for 5 profiles and needs a free account.

## Requirements

- The Ant0 app for Windows 10 or 11 (64-bit) or 64-bit Ubuntu 24.04 or Debian 13 or newer,
  installed, running and signed in: [download](https://ant0.link/download).
- Node 22.12+ or Python 3.10+, depending on the recipe.

## Quickstart

Start a profile through the local API and connect Playwright to it. Set `ANT0_TOKEN` to the token
shown in the app under Automation, and install `playwright`.

```js
import { chromium } from "playwright";

const api = "http://127.0.0.1:27100/v1";
const auth = { authorization: `Bearer ${process.env.ANT0_TOKEN}` };

const session = await fetch(`${api}/profiles/Shop%20DE/start`, {
  method: "POST",
  headers: { ...auth, "content-type": "application/json" },
  body: "{}",
}).then((r) => r.json());

const browser = await chromium.connectOverCDP(session.ws_endpoint);
const page = await browser.contexts()[0].newPage();
await page.goto("https://example.com");
```

Recipe 01 is the same flow with error handling and a stop at the end.

## Recipes

| # | Recipe | Languages |
|---|---|---|
| 01 | [Start a profile and connect Playwright](01-start-and-connect-playwright) | Node, Python |
| 02 | [Puppeteer over CDP](02-puppeteer-over-cdp) | Node |
| 03 | [Create a profile with a proxy](03-profile-with-proxy) | Node, Python |
| 04 | [Run several profiles in parallel](04-parallel-profiles) | Node, Python |
| 05 | [Import and export cookies](05-cookies-import-export) | Node, Python |
| 06 | [The SDK: `launch()` and `serve()`](06-sdk-launch-and-serve) | Node, Python |
| 07 | [MCP client config](07-mcp-client-config) | JSON, Node |
| 08 | [A small agent loop over MCP](08-agent-loop-mcp) | Node |
| 09 | [Screenshots and PDFs](09-screenshots-and-pdf) | Node, Python |
| 10 | [Clean up: stop running profiles](10-stop-running-profiles) | Node, Python |
| 11 | [The Claude Agent SDK with Ant0](11-claude-agent-sdk) | Node |
| 12 | [The OpenAI Agents SDK with Ant0](12-openai-agents-sdk) | Python |

There is also a [Claude Code plugin](claude-code-plugin) that adds the Ant0 MCP server and a skill. Install
it with `/plugin marketplace add Ant0-Browser/ant0-examples`, then `/plugin install ant0@ant0-examples`.

[`registry.yaml`](registry.yaml) lists the same recipes with the variables and API routes each one
uses.

## How the recipes work

- Each recipe is self-contained. Copy a folder and run it. Node folders have a `package.json`,
  Python folders have a `requirements.txt`.
- Recipes 01 to 05, 09 and 10 use the local API at `http://127.0.0.1:27100` (set `ANT0D_PORT` if
  yours differs). They read the token from `ANT0_TOKEN` and never print it.
- The scripts are checked in CI: Node with `tsc --noEmit`, Python with `ruff` and byte-compilation.
  CI does not run them, because they need the Ant0 app.
- Use test profiles. Several recipes stop a profile when they finish.

## Documentation

- [API reference](https://docs.ant0.link/api)
- [All docs](https://docs.ant0.link)
- [Changelog](https://ant0.link/changelog)

## Support

Questions and bugs go in [Issues](../../issues). For your account or billing, use the
[contact page](https://ant0.link/contact).

## Security

Please don't report security problems in public issues. See [SECURITY.md](SECURITY.md), or use
**Security → Report a vulnerability** on this repository.

## Licence

MIT-0. See [LICENSE](LICENSE). Copy the recipes freely, with no attribution needed.

The Ant0 app, the Ant0 Browser engine and the Ant0 cloud service are proprietary and not covered by
this licence.
