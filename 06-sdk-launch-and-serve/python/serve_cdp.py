"""serve(): the SDK starts the engine and exposes a plain CDP endpoint any client can use.

Needs ANT0_BROWSER_BINARY (the engine executable) and a signed-in Ant0 app.
"""

from ant0browser import serve
from playwright.sync_api import sync_playwright

# The with-block stops the browser and removes the temporary profile serve() created.
with serve(identity={"mode": "native"}) as srv:
    print("CDP endpoint: %s" % srv.cdp_url)  # http://127.0.0.1:<port>, loopback only
    with sync_playwright() as p:
        browser = p.chromium.connect_over_cdp(srv.cdp_url)
        page = browser.contexts[0].new_page()
        page.goto("https://example.com")
        print(page.title())
