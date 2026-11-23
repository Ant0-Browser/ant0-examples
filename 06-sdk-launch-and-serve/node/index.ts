// launch(): the SDK starts the engine and hands back a Playwright Browser.
// Needs ANT0_BROWSER_BINARY (the engine executable) and a signed-in Ant0 app.
import { launch } from "ant0-browser";

// Native identity: the browser presents the computer it runs on, and needs no extra assets.
// launch() uses a temporary profile and removes it when the browser closes.
const browser = await launch({ identity: { mode: "native" } });
try {
  const page = await browser.newPage();
  await page.goto("https://example.com");
  console.log(await page.title());
} finally {
  await browser.close();
}
