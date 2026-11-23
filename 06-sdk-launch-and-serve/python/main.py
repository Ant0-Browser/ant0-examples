"""launch(): the SDK starts the engine and hands back a Playwright browser.

Needs ANT0_BROWSER_BINARY (the engine executable) and a signed-in Ant0 app.
"""

from ant0browser import launch

# Native identity: the browser presents the computer it runs on, and needs no extra assets.
# launch() uses a temporary profile and removes it when the browser closes.
browser = launch(identity={"mode": "native"})
try:
    page = browser.new_page()
    page.goto("https://example.com")
    print(page.title())
finally:
    browser.close()
