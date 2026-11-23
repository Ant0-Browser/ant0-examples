# 01 Start a profile and connect Playwright

Starts an existing profile through the local API, attaches Playwright over CDP, opens a page and
stops the profile again. This is the base pattern for the other recipes.

Uses: `POST /v1/profiles/{id}/start`, `POST /v1/profiles/{id}/stop`.

## Requirements

- The Ant0 app, running and signed in.
- A profile to test with. Use one profile for this and run one script at a time: stopping it ends
  its browser.
- `ANT0_TOKEN`: the token shown in the app under Automation.
- `ANT0_PROFILE_ID`: the profile's UUID or its exact name.
- Optional `ANT0D_PORT` if the app's local service is not on port 27100.
- Node 22.12 or newer, or Python 3.10 or newer. You do not need to install a browser.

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
python -m pip install -r requirements.txt   # do not run `playwright install`
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop DE" python main.py
```

Set the token in your shell or a secrets manager rather than typing it into a command line that
lands in your history.

## Expected output

```
Example Domain
```

## Notes

- Use `/start`, not `/run`. `/run` does not return a CDP endpoint.
- The API stops the browser. The scripts do not call `browser.close()` over CDP.
- A delegated API key needs the `profiles:run` and `profiles:cdp` scopes to start, and
  `profiles:stop` to stop. The local Automation token is not limited by scopes, so keep it private.
