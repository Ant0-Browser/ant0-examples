# 02 Puppeteer over CDP

The same flow as recipe 01, with Puppeteer instead of Playwright. Any CDP client works the same
way: start the profile, then connect to `ws_endpoint`.

Uses: `POST /v1/profiles/{id}/start`, `POST /v1/profiles/{id}/stop`.

## Requirements

- The Ant0 app, running and signed in.
- `ANT0_TOKEN` (app, Automation) and `ANT0_PROFILE_ID` (UUID or exact name of a test profile).
- Node 22.12 or newer. Install `puppeteer-core`, which does not download a browser.

## Run

```sh
cd node
npm install
ANT0_TOKEN=... ANT0_PROFILE_ID="Shop DE" npm start
```

## Expected output

```
Example Domain
```

## Notes

- `puppeteer.connect` takes the browser-level WebSocket in `browserWSEndpoint`. That is the
  `ws_endpoint` field of the session.
- `browser.disconnect()` drops the Puppeteer connection. The API call stops the profile.
