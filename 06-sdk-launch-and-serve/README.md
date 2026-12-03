# 06 The SDK: `launch()` and `serve()`

Two ways to start a browser straight from code with the `ant0-browser` package (0.2.2), without
a saved profile:

- `launch()` returns a Playwright browser.
- `serve()` starts the engine and gives you a local CDP endpoint for any client.

## Requirements

- The Ant0 app, installed, running and signed in. The SDK asks its local service for a launch
  ticket.
- The Ant0 Browser engine installed, and `ANT0_BROWSER_BINARY` set to the absolute path of its
  executable. A stock Chrome or Chromium does not work.
- Linux with glibc 2.39 or newer (Ubuntu 24.04, Debian 13), or Windows.
- Node 22.12 or newer, or Python 3.10 or newer.

## Run

Node:

```sh
cd node
npm install
ANT0_BROWSER_BINARY=/path/to/engine npm start         # launch()
ANT0_BROWSER_BINARY=/path/to/engine npm run serve     # serve()
```

Python:

```sh
cd python
python -m pip install -r requirements.txt   # do not run `playwright install`
ANT0_BROWSER_BINARY=/path/to/engine python main.py        # launch()
ANT0_BROWSER_BINARY=/path/to/engine python serve_cdp.py   # serve()
```

## Expected output

`launch()`:

```
Example Domain
```

`serve()`:

```
CDP endpoint: http://127.0.0.1:41873
Example Domain
```

The port changes on every run.

## Notes

- Both calls use `identity: { mode: "native" }`, so the browser shows the computer it runs on and
  needs no extra assets. See the [SDK guide](https://docs.ant0.link/sdk) for other identity modes.
- `launch()` makes a temporary profile and removes it when the browser closes.
- `serve()` binds to loopback. Its handle has `close()`, which stops the browser and removes the
  temporary profile. Call it yourself, because the SDK installs no signal handlers.
- Both run headless by default. For a visible window pass `headless: false` to `serve()`, or use the
  usual Playwright launch options with `launch()`.
- Running as root (for example in a container): the engine refuses to start with its sandbox on, so
  `serve()` fails. Run as a normal user, or pass `chromiumSandbox: false` (Python
  `chromium_sandbox=False`) and accept that the browser then runs without that protection.
- These calls start their own engine. They do not use the profiles in your app. For saved
  profiles, use the local API (recipes 01 to 05).
