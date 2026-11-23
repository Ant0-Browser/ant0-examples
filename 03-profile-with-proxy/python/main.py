"""Create a profile with a proxy, check the proxy, start the profile, then stop it."""

from __future__ import annotations

import os
import sys
import time
from typing import Any, Optional

import requests

TOKEN = os.environ.get("ANT0_TOKEN")
PROXY_URL = os.environ.get("ANT0_PROXY_URL")  # for example http://user:pass@host:8080
if not TOKEN or not PROXY_URL:
    raise SystemExit("Set ANT0_TOKEN and ANT0_PROXY_URL")

BASE = "http://127.0.0.1:%s/v1" % os.environ.get("ANT0D_PORT", "27100")
HEADERS = {"Authorization": "Bearer " + TOKEN}


def api(method: str, path: str, body: Optional[dict] = None) -> Any:
    res = requests.request(method, BASE + path, headers=HEADERS, json=body, timeout=120)
    if not res.ok:
        try:
            err = res.json()
        except ValueError:
            err = {}
        # Print only the error code and the status. The daemon's message can echo the proxy URL.
        code = err.get("error") if isinstance(err, dict) else None
        raise RuntimeError(
            "%s %s failed: %s %s"
            % (method, path, res.status_code, code if isinstance(code, str) else "unknown_error")
        )
    return None if res.status_code == 204 else res.json()


# 1. Create the profile. An inline proxy ({"url": ...}) becomes a shared proxy that the
#    profile references through network.proxy_id.
profile = api(
    "POST",
    "/profiles",
    {
        "name": "example-proxy-%d" % int(time.time() * 1000),
        "network": {"proxy": {"url": PROXY_URL}},
    },
)
proxy_id: Optional[str] = None
cleanup_failed = False

try:
    proxy_id = profile["network"]["proxy_id"]
    if not proxy_id:
        raise RuntimeError("The profile has no proxy_id")
    print("profile %s uses proxy %s" % (profile["id"], proxy_id))

    # 2. Probe the proxy. A bad proxy answers ok: false, not an HTTP error.
    check = api("POST", "/proxies/%s/check" % proxy_id)
    print(
        "proxy check: ok=%s ip=%s country=%s"
        % (str(check["ok"]).lower(), check["ip"], check["country"])
    )
    if not check["ok"]:
        raise RuntimeError(
            "Proxy check failed. The proxy did not answer; check the URL and the credentials."
        )

    # 3. Start the profile. It launches with the proxy already applied.
    session = api("POST", "/profiles/%s/start" % profile["id"], {})
    print("started pid %s, browser %s" % (session["pid"], session["browser_version"]))
    api("POST", "/profiles/%s/stop" % profile["id"], {})
finally:
    # Optional clean-up: ANT0_CLEANUP=1 deletes the profile for good, then its proxy.
    # A clean-up failure is logged and never replaces the original error.
    if os.environ.get("ANT0_CLEANUP") == "1":
        try:
            api("DELETE", "/profiles/%s?permanent=true" % profile["id"])
            if proxy_id:
                api("DELETE", "/proxies/%s" % proxy_id)
            print("deleted the profile and the proxy" if proxy_id else "deleted the profile")
        except Exception as cleanup_error:
            print("clean-up failed: %s" % cleanup_error, file=sys.stderr)
            cleanup_failed = True

if cleanup_failed:
    raise SystemExit(1)
