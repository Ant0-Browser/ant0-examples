"""List the profiles that are running and stop them. Dry run unless you pass --yes."""

from __future__ import annotations

import os
import sys
from typing import Any, Optional

import requests

TOKEN = os.environ.get("ANT0_TOKEN")
if not TOKEN:
    raise SystemExit("Set ANT0_TOKEN")
APPLY = "--yes" in sys.argv[1:]

BASE = "http://127.0.0.1:%s/v1" % os.environ.get("ANT0D_PORT", "27100")
HEADERS = {"Authorization": "Bearer " + TOKEN}


def api(method: str, path: str, body: Optional[dict] = None) -> Any:
    res = requests.request(method, BASE + path, headers=HEADERS, json=body, timeout=120)
    if not res.ok:
        try:
            err = res.json()
        except ValueError:
            err = {}
        raise RuntimeError(
            "%s %s failed: %s %s %s"
            % (method, path, res.status_code, err.get("error"), err.get("message"))
        )
    return None if res.status_code == 204 else res.json()


# GET /v1/sessions lists every profile whose browser is up.
items = api("GET", "/sessions")["items"]
if not items:
    print("no running profiles")
    sys.exit(0)
for s in items:
    print("running: %s (pid %s)" % (s["profile_id"], s["pid"]))

if not APPLY:
    print("dry run. Pass --yes to stop them.")
    sys.exit(0)

# bulk-stop takes up to 50 ids per call and reports failures per id.
stopped = 0
for i in range(0, len(items), 50):
    ids = [s["profile_id"] for s in items[i : i + 50]]
    out = api("POST", "/profiles/bulk-stop", {"ids": ids})
    stopped += out["updated"]
    for e in out["errors"]:
        print("%s: %s: %s" % (e["id"], e["error"], e["message"]), file=sys.stderr)
print("stopped %d of %d" % (stopped, len(items)))
