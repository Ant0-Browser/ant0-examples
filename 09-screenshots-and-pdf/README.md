# 09 Screenshots and PDFs

Starts a profile headless, opens a page, then saves a full-page PNG and an A4 PDF to `out/`.

Uses: `POST /v1/profiles/{id}/start` with `{ "headless": true }`, `POST /v1/profiles/{id}/stop`.

## Requirements

- The Ant0 app, running and signed in.
- `ANT0_TOKEN` (app, Automation) and `ANT0_PROFILE_ID` (UUID or exact name of a test profile).
- Optional `ANT0_URL` (default `https://example.com`).
- Node 22.12 or newer, or Python 3.10 or newer.

## Run

Node:

```sh
cd node
npm install
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop DE" npm start
```

Python:

```sh
cd python
python -m pip install -r requirements.txt
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop DE" python main.py
```

## Expected output

```
wrote out/page.png and out/page.pdf
```

## Notes

- Chromium only prints PDFs when it runs headless, so the start body sets `headless: true`.
  Screenshots work in both modes.
- The `start` body also accepts `start_urls`, `extra_args` and `timeout_s`.
