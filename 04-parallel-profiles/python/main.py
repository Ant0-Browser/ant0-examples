"""Start several profiles at once, visit a page in each, then stop them all."""

from __future__ import annotations

import asyncio
import os
import sys
from typing import Any, Optional
from urllib.parse import quote

import requests
from playwright.async_api import async_playwright

TOKEN = os.environ.get("ANT0_TOKEN")
IDS = [s.strip() for s in os.environ.get("ANT0_PROFILE_IDS", "").split(",") if s.strip()]
if not TOKEN or not IDS:
    raise SystemExit("Set ANT0_TOKEN and ANT0_PROFILE_IDS (comma-separated)")
URL = os.environ.get("ANT0_URL", "https://example.com")

BASE = "http://127.0.0.1:%s/v1" % os.environ.get("ANT0D_PORT", "27100")
HEADERS = {"Authorization": "Bearer " + TOKEN}


def post(path: str, body: Optional[dict] = None) -> Any:
    res = requests.post(BASE + path, headers=HEADERS, json=body or {}, timeout=120)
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


started: list[str] = []


async def work(playwright: Any, profile_id: str) -> str:
    # requests is blocking, so run it in a thread to keep the profiles parallel.
    session = await asyncio.to_thread(post, "/profiles/%s/start" % quote(profile_id, safe=""))
    started.append(profile_id)
    browser = await playwright.chromium.connect_over_cdp(session["ws_endpoint"])
    page = await browser.contexts[0].new_page()
    await page.goto(URL)
    return "%s: %s" % (profile_id, await page.title())


async def main() -> bool:
    failures: list = []
    try:
        async with async_playwright() as playwright:
            results = await asyncio.gather(
                *(work(playwright, i) for i in IDS), return_exceptions=True
            )
        for profile_id, result in zip(IDS, results, strict=True):
            if isinstance(result, BaseException):
                print("%s: failed: %s" % (profile_id, result))
            else:
                print(result)
    finally:
        # Stop only what this script started. bulk-stop takes up to 50 ids per call, so send
        # them in batches, and it reports failures per id instead of failing the whole call.
        stopped = 0
        for i in range(0, len(started), 50):
            # A failed batch is recorded and the next batches still run.
            try:
                out = post("/profiles/bulk-stop", {"ids": started[i : i + 50]})
                stopped += out["updated"]
                for e in out["errors"]:
                    failures.append("stop %s: %s: %s" % (e["id"], e["error"], e["message"]))
            except Exception as e:
                failures.append("stop batch starting at %d: %s" % (i, e))
        if started:
            print("stopped %d of %d" % (stopped, len(started)))
        for f in failures:
            print(f, file=sys.stderr)

    return bool(failures)


if asyncio.run(main()):
    raise SystemExit(1)
