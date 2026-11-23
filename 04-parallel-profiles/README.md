# 04 Run several profiles in parallel

Starts a list of profiles at the same time, opens a page in each one, prints the page titles and
stops the profiles it started.

Uses: `POST /v1/profiles/{id}/start`, `POST /v1/profiles/bulk-stop`.

## Requirements

- The Ant0 app, running and signed in.
- `ANT0_TOKEN` (app, Automation).
- `ANT0_PROFILE_IDS`: a comma-separated list of profile UUIDs or exact names. Use test profiles
  that nothing else is running.
- Optional `ANT0_URL` (default `https://example.com`).
- Node 22.12 or newer, or Python 3.10 or newer.

## Run

Node:

```sh
cd node
npm install
ANT0_TOKEN=... ANT0_PROFILE_IDS="Shop DE,Shop FR,Shop ES" npm start
```

Python:

```sh
cd python
python -m pip install -r requirements.txt
ANT0_TOKEN=... ANT0_PROFILE_IDS="Shop DE,Shop FR,Shop ES" python main.py
```

## Expected output

```
Shop DE: Example Domain
Shop FR: Example Domain
Shop ES: Example Domain
stopped 3 of 3
```

The order of the lines can vary, because the profiles run in parallel.

## Notes

- Each profile is its own browser with its own cookies and storage, so the tasks share nothing.
- Use `/start` for each profile. `POST /v1/profiles/bulk-start` does not return CDP endpoints.
- If one profile fails, the others continue. The script reports the failure and still stops
  everything it started.
- `bulk-stop` accepts at most 50 ids per call. If one batch fails, the script still stops the other
  batches, then reports every error and exits non-zero.
