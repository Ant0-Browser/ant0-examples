# 05 Import and export cookies

Exports a profile's cookies to a file, or imports a file into a profile.

Uses: `GET /v1/profiles/{id}/status`, `GET /v1/profiles/{id}/cookies`,
`POST /v1/profiles/{id}/cookies`, and `POST /v1/profiles/{id}/start` and `/stop` when the profile
has to be started for an export.

## Requirements

- The Ant0 app, running and signed in.
- `ANT0_TOKEN` (app, Automation) and `ANT0_PROFILE_ID` (UUID or exact name).
- Node 18 or newer, or Python 3.10 or newer.

## Run

Node:

```sh
cd node
npm install
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop DE" npx tsx index.ts export cookies.json
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop FR" npx tsx index.ts import cookies.json
```

Python:

```sh
cd python
python -m pip install -r requirements.txt
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop DE" python main.py export cookies.json
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop FR" python main.py import cookies.json
```

Add `netscape` after the file name on `export` to write a `cookies.txt` file instead of JSON.

## Expected output

```
wrote cookies.json
imported 14 cookies, applied: next_start
```

The count is an example. `applied` is `now` when the profile is running and `next_start` when it
is stopped.

## Notes

- Export reads the running browser. The scripts start the profile headless if needed and stop it
  again only if they started it. If the profile is starting or stopping, they exit with a message:
  run them again once it is running or stopped.
- Import accepts Cookie-Editor JSON, Playwright and Puppeteer cookie arrays, and Netscape
  `cookies.txt`. The scripts send `format: "auto"`, which detects the format.
- Cookie files are logins. The scripts write them readable by you only (mode 0600, set on a temporary file in the same folder that is then renamed over the target), and `.gitignore` here
  skips `cookies.json` and `cookies.txt`. Do not commit or share them.
