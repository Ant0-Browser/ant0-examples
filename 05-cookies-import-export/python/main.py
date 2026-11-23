"""Export a profile's cookies to a file, or import a file into a profile.

python main.py export cookies.json [json|netscape]
python main.py import cookies.json
"""

from __future__ import annotations

import json
import os
import sys
import tempfile
from typing import Any, Optional
from urllib.parse import quote

import requests

TOKEN = os.environ.get("ANT0_TOKEN")
PROFILE_ID = os.environ.get("ANT0_PROFILE_ID")
args = sys.argv[1:]
if not TOKEN or not PROFILE_ID or len(args) < 2 or args[0] not in ("export", "import"):
    raise SystemExit(
        "Set ANT0_TOKEN and ANT0_PROFILE_ID, then run: main.py export|import <file> [format]"
    )
command, path = args[0], args[1]
fmt = args[2] if len(args) > 2 else "json"
if fmt not in ("json", "netscape"):
    raise SystemExit("format is json or netscape")

BASE = "http://127.0.0.1:%s/v1" % os.environ.get("ANT0D_PORT", "27100")
HEADERS = {"Authorization": "Bearer " + TOKEN}
PROFILE = quote(PROFILE_ID, safe="")


def api(method: str, route: str, body: Optional[dict] = None) -> Any:
    res = requests.request(method, BASE + route, headers=HEADERS, json=body, timeout=120)
    if not res.ok:
        try:
            err = res.json()
        except ValueError:
            err = {}
        raise RuntimeError(
            "%s %s failed: %s %s %s"
            % (method, route, res.status_code, err.get("error"), err.get("message"))
        )
    if res.status_code == 204:
        return None
    # Cookie export answers JSON for format=json and plain text for format=netscape.
    return res.json() if "json" in res.headers.get("content-type", "") else res.text


if command == "import":
    # format "auto" detects Cookie-Editor JSON, Playwright/Puppeteer arrays and Netscape files.
    # A running profile gets the cookies now. A stopped one applies them on its next start.
    with open(path, encoding="utf-8") as f:
        data = f.read()
    out = api("POST", "/profiles/%s/cookies" % PROFILE, {"format": "auto", "data": data})
    print("imported %d cookies, applied: %s" % (out["imported"], out["applied"]))
else:
    # Export reads the running browser, so start the profile first if it is not running.
    status = api("GET", "/profiles/%s/status" % PROFILE)
    # A profile that is starting or stopping cannot be started or exported now (the daemon
    # would answer 409), so refuse with a clear message instead. Run the script again in a moment.
    if status["state"] in ("starting", "stopping"):
        raise SystemExit(
            "The profile is %s. Wait until it is running or stopped, then run this again."
            % status["state"]
        )
    was_running = status["state"] == "running"
    # A profile this script starts has no one watching it, so it starts headless.
    if not was_running:
        api("POST", "/profiles/%s/start" % PROFILE, {"headless": True})
    try:
        cookies = api("GET", "/profiles/%s/cookies?format=%s" % (PROFILE, fmt))
        text = cookies if isinstance(cookies, str) else json.dumps(cookies, indent=2)
        # Cookies are credentials: write a new file that only you can read (0600, which
        # mkstemp uses) in the same folder, then rename it over the target. The target never
        # exists with wider permissions.
        fd, tmp = tempfile.mkstemp(
            dir=os.path.dirname(os.path.abspath(path)), prefix=".cookies-", suffix=".tmp"
        )
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                f.write(text)
            os.replace(tmp, path)
        except BaseException:
            if os.path.exists(tmp):
                os.remove(tmp)
            raise
        print("wrote %s" % path)
    finally:
        if not was_running:
            api("POST", "/profiles/%s/stop" % PROFILE, {})
