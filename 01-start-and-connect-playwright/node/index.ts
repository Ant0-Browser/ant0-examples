// Start a profile over the local API, connect Playwright to it, then stop it.
import { chromium } from "playwright-core";

const token = process.env.ANT0_TOKEN;
const profileId = process.env.ANT0_PROFILE_ID;
if (!token || !profileId) throw new Error("Set ANT0_TOKEN and ANT0_PROFILE_ID");

const base = `http://127.0.0.1:${process.env.ANT0D_PORT ?? "27100"}/v1`;
const profile = encodeURIComponent(profileId); // a UUID or the exact profile name

// The fields of the Session the API returns (see POST /v1/profiles/{id}/start).
interface Session {
  profile_id: string;
  pid: number;
  ws_endpoint: string;
  debug_port: number;
  cdp_http: string;
  browser_version: string;
  user_agent: string | null;
  headless: boolean;
  started_at: string;
}

async function post<T>(path: string): Promise<T> {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: "{}",
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(`POST ${path} failed: ${res.status} ${err.error ?? ""} ${err.message ?? ""}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

// If start fails, nothing is running and there is nothing to stop.
const session = await post<Session>(`/profiles/${profile}/start`);
try {
  const browser = await chromium.connectOverCDP(session.ws_endpoint);
  const page = await browser.contexts()[0].newPage();
  await page.goto("https://example.com");
  console.log(await page.title());
} finally {
  // Stopping through the API is what ends the profile's browser.
  await post(`/profiles/${profile}/stop`);
}
