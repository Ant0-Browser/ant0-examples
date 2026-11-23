"""Start a profile over the local API, connect Playwright to it, then stop it."""

from __future__ import annotations

import os
from typing import Any
from urllib.parse import quote

import requests
from playwright.sync_api import sync_playwright

TOKEN = os.environ.get("ANT0_TOKEN")
PROFILE_ID = os.environ.get("ANT0_PROFILE_ID")
if not TOKEN or not PROFILE_ID:
    raise SystemExit("Set ANT0_TOKEN and ANT0_PROFILE_ID")

BASE = "http://127.0.0.1:%s/v1" % os.environ.get("ANT0D_PORT", "27100")
HEADERS = {"Authorization": "Bearer " + TOKEN}
PROFILE = quote(PROFILE_ID, safe="")  # a UUID or the exact profile name


def post(path: str) -> Any:
    res = requests.post(BASE + path, headers=HEADERS, json={}, timeout=120)
    if not res.ok:
        try:
            err = res.json()
        except ValueError:
            err = {}
        raise RuntimeError(
            "POST %s failed: %s %s %s"
            % (path, res.status_code, err.get("error"), err.get("message"))
        )
    return None if res.status_code == 204 else res.json()


# The Session has ws_endpoint, cdp_http, debug_port, pid, browser_version and more.
# If start fails, nothing is running and there is nothing to stop.
session = post("/profiles/%s/start" % PROFILE)
try:
    with sync_playwright() as p:
        browser = p.chromium.connect_over_cdp(session["ws_endpoint"])
        page = browser.contexts[0].new_page()
        page.goto("https://example.com")
        print(page.title())
finally:
    # Stopping through the API is what ends the profile's browser.
    post("/profiles/%s/stop" % PROFILE)
