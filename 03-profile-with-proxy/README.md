# 03 Create a profile with a proxy

Creates a profile that uses a proxy, probes the proxy, starts the profile, then stops it.

Uses: `POST /v1/profiles`, `POST /v1/proxies/{id}/check`, `POST /v1/profiles/{id}/start`,
`POST /v1/profiles/{id}/stop`, and with `ANT0_CLEANUP=1` also `DELETE /v1/profiles/{id}` and
`DELETE /v1/proxies/{id}`.

## Requirements

- The Ant0 app, running and signed in, with room for one more profile on your plan.
- `ANT0_TOKEN` (app, Automation).
- `ANT0_PROXY_URL`: a proxy URL such as `http://user:pass@host:8080`. HTTP, HTTPS, SOCKS5 and
  SOCKS4 are accepted. Treat the URL as a secret. The scripts never print it. When a call fails, they print only the HTTP status and the daemon's `error` code, never its message, because the message can echo the proxy URL.
- Node 18 or newer, or Python 3.10 or newer. No other packages are needed for Node.

## Run

Keep the token and the proxy URL off the command line, where your shell history and the process
list would keep them. Read them from a prompt in your shell (bash), or from a file only you can
read, and export them:

```sh
read -rsp "ANT0_TOKEN: " ANT0_TOKEN; echo; export ANT0_TOKEN
read -rsp "ANT0_PROXY_URL: " ANT0_PROXY_URL; echo; export ANT0_PROXY_URL
# or, from a private file:  export ANT0_PROXY_URL="$(cat ~/.ant0-proxy-url)"
```

Node:

```sh
cd node
npm install
npm start
```

Python:

```sh
cd python
python -m pip install -r requirements.txt
python main.py
```

Add `ANT0_CLEANUP=1` to delete the profile for good and its proxy at the end. Without it, the
profile and proxy stay in the app. Clean-up also runs when a step fails. If clean-up itself fails,
the script logs that and still reports the original error.

## Expected output

```
profile 3f1c0c52-... uses proxy 8d7a41b0-...
proxy check: ok=true ip=203.0.113.7 country=DE
started pid 12345, browser 158.0.8127.18-ant0.11
```

The ids, IP, country and version are examples. Yours will differ.

## Notes

- `network.proxy` accepts `{ "url": ... }`, `{ "line": ... }` (a provider line) or the full object
  (`type`, `host`, `port`, `username`, `password`). The proxy becomes a shared proxy that the
  profile points to through `network.proxy_id`.
- To reuse one proxy for many profiles, create it once with `POST /v1/proxies` and pass its id as
  `network.proxy_id` when you create each profile.
- A proxy that fails its check answers `ok: false`. It is not an HTTP error.
