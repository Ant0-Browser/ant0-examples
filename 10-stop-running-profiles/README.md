# 10 Clean up: stop running profiles

Lists every profile whose browser is up and stops them. It is a dry run unless you pass `--yes`.

Uses: `GET /v1/sessions`, `POST /v1/profiles/bulk-stop`.

## Requirements

- The Ant0 app, running and signed in.
- `ANT0_TOKEN` (app, Automation).
- Node 18 or newer, or Python 3.10 or newer.

## Run

Node:

```sh
cd node
npm install
ANT0_TOKEN=... npm start                  # lists, stops nothing
ANT0_TOKEN=... npm start -- --yes         # stops them
```

Python:

```sh
cd python
python -m pip install -r requirements.txt
ANT0_TOKEN=... python main.py             # lists, stops nothing
ANT0_TOKEN=... python main.py --yes       # stops them
```

## Expected output

```
running: 3f1c0c52-0d5e-4c1a-9a41-7b2f6c1d9e10 (pid 12345)
dry run. Pass --yes to stop them.
```

With `--yes` the last line is `stopped 1 of 1`. The id and pid are examples.

## Notes

- This stops every running profile, including ones another script or you started in the app.
  Check the list first.
- `bulk-stop` is graceful, and it reports failures per id. To stop one profile, call
  `POST /v1/profiles/{id}/stop`. Its body accepts `force: true` to kill the browser at once.
- Shell equivalent with the command line: `ant0 profiles ls --running --json`, then
  `ant0 profiles stop <profile>`.
