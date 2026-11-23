// Export a profile's cookies to a file, or import a file into a profile.
//   tsx index.ts export cookies.json [json|netscape]
//   tsx index.ts import cookies.json
import { randomBytes } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";

const token = process.env.ANT0_TOKEN;
const profileId = process.env.ANT0_PROFILE_ID;
const [command, file, format = "json"] = process.argv.slice(2);
if (!token || !profileId || !file || (command !== "export" && command !== "import")) {
  throw new Error("Set ANT0_TOKEN and ANT0_PROFILE_ID, then run: index.ts export|import <file>");
}
if (format !== "json" && format !== "netscape") throw new Error("format is json or netscape");

const base = `http://127.0.0.1:${process.env.ANT0D_PORT ?? "27100"}/v1`;
const profile = encodeURIComponent(profileId);

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(`${method} ${path} failed: ${res.status} ${err.error ?? ""} ${err.message ?? ""}`);
  }
  if (res.status === 204) return undefined as T;
  // Cookie export answers JSON for format=json and plain text for format=netscape.
  const isJson = (res.headers.get("content-type") ?? "").includes("json");
  return (isJson ? await res.json() : await res.text()) as T;
}

if (command === "import") {
  // format "auto" detects Cookie-Editor JSON, Playwright/Puppeteer arrays and Netscape files.
  // A running profile gets the cookies now. A stopped one applies them on its next start.
  const data = await readFile(file, "utf8");
  const out = await api<{ imported: number; applied: "now" | "next_start" }>(
    "POST",
    `/profiles/${profile}/cookies`,
    { format: "auto", data },
  );
  console.log(`imported ${out.imported} cookies, applied: ${out.applied}`);
} else {
  // Export reads the running browser, so start the profile first if it is not running.
  const status = await api<{ state: string }>("GET", `/profiles/${profile}/status`);
  // A profile that is starting or stopping cannot be started or exported now (the daemon would
  // answer 409), so refuse with a clear message instead. Run the script again in a moment.
  if (status.state === "starting" || status.state === "stopping") {
    throw new Error(`The profile is ${status.state}. Wait until it is running or stopped, then run this again.`);
  }
  const wasRunning = status.state === "running";
  // A profile this script starts has no one watching it, so it starts headless.
  if (!wasRunning) await api("POST", `/profiles/${profile}/start`, { headless: true });
  try {
    const cookies = await api<unknown>("GET", `/profiles/${profile}/cookies?format=${format}`);
    const text = typeof cookies === "string" ? cookies : JSON.stringify(cookies, null, 2);
    // Cookies are credentials: write a new file that only you can read (0600) in the same
    // folder, then rename it over the target. The target never exists with wider permissions.
    const tmp = `${file}.${randomBytes(6).toString("hex")}.tmp`;
    try {
      await writeFile(tmp, text, { mode: 0o600, flag: "wx" });
      await rename(tmp, file);
    } catch (e) {
      await rm(tmp, { force: true });
      throw e;
    }
    console.log(`wrote ${file}`);
  } finally {
    if (!wasRunning) await api("POST", `/profiles/${profile}/stop`, {});
  }
}
