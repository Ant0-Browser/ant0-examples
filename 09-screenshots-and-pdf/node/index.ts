// Save a screenshot and a PDF of a page. PDF needs a headless browser, so start headless.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const token = process.env.ANT0_TOKEN;
const profileId = process.env.ANT0_PROFILE_ID;
if (!token || !profileId) throw new Error("Set ANT0_TOKEN and ANT0_PROFILE_ID");
const url = process.env.ANT0_URL ?? "https://example.com";

const base = `http://127.0.0.1:${process.env.ANT0D_PORT ?? "27100"}/v1`;
const profile = encodeURIComponent(profileId);

async function post<T>(path: string, body: unknown = {}): Promise<T> {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(`POST ${path} failed: ${res.status} ${err.error ?? ""} ${err.message ?? ""}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

const session = await post<{ ws_endpoint: string }>(`/profiles/${profile}/start`, { headless: true });
try {
  const browser = await chromium.connectOverCDP(session.ws_endpoint);
  const page = await browser.contexts()[0].newPage();
  await page.goto(url);
  await mkdir("out", { recursive: true });
  await page.screenshot({ path: "out/page.png", fullPage: true });
  await page.pdf({ path: "out/page.pdf", format: "A4" });
  console.log("wrote out/page.png and out/page.pdf");
} finally {
  await post(`/profiles/${profile}/stop`);
}
