// Start a profile over the local API and drive it with Puppeteer over CDP.
import puppeteer from "puppeteer-core";

const token = process.env.ANT0_TOKEN;
const profileId = process.env.ANT0_PROFILE_ID;
if (!token || !profileId) throw new Error("Set ANT0_TOKEN and ANT0_PROFILE_ID");

const base = `http://127.0.0.1:${process.env.ANT0D_PORT ?? "27100"}/v1`;
const profile = encodeURIComponent(profileId);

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

const session = await post<Session>(`/profiles/${profile}/start`);
try {
  // ws_endpoint is the browser-level WebSocket, which is what puppeteer.connect wants.
  const browser = await puppeteer.connect({ browserWSEndpoint: session.ws_endpoint });
  const page = await browser.newPage();
  await page.goto("https://example.com");
  console.log(await page.title());
  // Drop the Puppeteer connection. The API call below is what stops the profile.
  await browser.disconnect();
} finally {
  await post(`/profiles/${profile}/stop`);
}
