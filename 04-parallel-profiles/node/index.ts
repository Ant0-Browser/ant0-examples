// Start several profiles at once, visit a page in each, then stop them all.
import { chromium } from "playwright-core";

const token = process.env.ANT0_TOKEN;
const ids = (process.env.ANT0_PROFILE_IDS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
if (!token || ids.length === 0) throw new Error("Set ANT0_TOKEN and ANT0_PROFILE_IDS (comma-separated)");
const url = process.env.ANT0_URL ?? "https://example.com";

const base = `http://127.0.0.1:${process.env.ANT0D_PORT ?? "27100"}/v1`;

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

interface Session {
  profile_id: string;
  ws_endpoint: string;
}

const started: string[] = [];

// Each profile has its own browser, so the work runs in parallel with no shared state.
async function work(id: string): Promise<string> {
  const session = await post<Session>(`/profiles/${encodeURIComponent(id)}/start`);
  started.push(id);
  const browser = await chromium.connectOverCDP(session.ws_endpoint);
  const page = await browser.contexts()[0].newPage();
  await page.goto(url);
  return `${id}: ${await page.title()}`;
}

try {
  const results = await Promise.allSettled(ids.map(work));
  for (const [i, r] of results.entries()) {
    if (r.status === "fulfilled") console.log(r.value);
    else console.error(`${ids[i]}: failed: ${r.reason}`);
  }
} finally {
  // Stop only what this script started. bulk-stop takes up to 50 ids per call, so send them in
  // batches, and it reports failures per id instead of failing the whole call.
  let stopped = 0;
  const failures: string[] = [];
  for (let i = 0; i < started.length; i += 50) {
    // A failed batch is recorded and the next batches still run.
    try {
      const out = await post<{ updated: number; errors: { id: string; error: string; message: string }[] }>(
        "/profiles/bulk-stop",
        { ids: started.slice(i, i + 50) },
      );
      stopped += out.updated;
      for (const e of out.errors) failures.push(`stop ${e.id}: ${e.error}: ${e.message}`);
    } catch (e) {
      failures.push(`stop batch starting at ${i}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (started.length > 0) console.log(`stopped ${stopped} of ${started.length}`);
  for (const f of failures) console.error(f);
  if (failures.length > 0) process.exitCode = 1;
}
