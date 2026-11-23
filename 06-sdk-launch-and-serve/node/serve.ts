// serve(): the SDK starts the engine and exposes a plain CDP endpoint any client can use.
// Needs ANT0_BROWSER_BINARY (the engine executable) and a signed-in Ant0 app.
import { serve } from "ant0-browser";
import { chromium } from "playwright-core";

const srv = await serve({ identity: { mode: "native" } });
try {
  console.log(`CDP endpoint: ${srv.cdpUrl}`); // http://127.0.0.1:<port>, loopback only
  const browser = await chromium.connectOverCDP(srv.cdpUrl);
  const page = await browser.contexts()[0].newPage();
  await page.goto("https://example.com");
  console.log(await page.title());
} finally {
  // Stops the browser and removes the temporary profile serve() created.
  await srv.close();
}
