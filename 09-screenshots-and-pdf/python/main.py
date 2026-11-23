"""Save a screenshot and a PDF of a page. PDF needs a headless browser, so start headless."""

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
URL = os.environ.get("ANT0_URL", "https://example.com")

BASE = "http://127.0.0.1:%s/v1" % os.environ.get("ANT0D_PORT", "27100")
HEADERS = {"Authorization": "Bearer " + TOKEN}
PROFILE = quote(PROFILE_ID, safe="")


def post(path: str, body: dict) -> Any:
    res = requests.post(BASE + path, headers=HEADERS, json=body, timeout=120)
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


session = post("/profiles/%s/start" % PROFILE, {"headless": True})
try:
    with sync_playwright() as p:
        browser = p.chromium.connect_over_cdp(session["ws_endpoint"])
        page = browser.contexts[0].new_page()
        page.goto(URL)
        os.makedirs("out", exist_ok=True)
        page.screenshot(path="out/page.png", full_page=True)
        page.pdf(path="out/page.pdf", format="A4")
        print("wrote out/page.png and out/page.pdf")
finally:
    post("/profiles/%s/stop" % PROFILE, {})
