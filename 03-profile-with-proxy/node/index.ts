// Create a profile with a proxy, check the proxy, start the profile, then stop it.
const token = process.env.ANT0_TOKEN;
const proxyUrl = process.env.ANT0_PROXY_URL; // for example http://user:pass@host:8080
if (!token || !proxyUrl) throw new Error("Set ANT0_TOKEN and ANT0_PROXY_URL");

const base = `http://127.0.0.1:${process.env.ANT0D_PORT ?? "27100"}/v1`;

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    // Print only the error code and the status. The daemon's message can echo the proxy URL.
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(`${method} ${path} failed: ${res.status} ${typeof err.error === "string" ? err.error : "unknown_error"}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

interface Profile {
  id: string;
  name: string;
  network: { proxy_id: string | null };
}
interface ProxyCheck {
  ok: boolean;
  ip: string | null;
  country: string | null;
  latency_ms: number | null;
  error: string | null;
}
interface Session {
  profile_id: string;
  pid: number;
  ws_endpoint: string;
  browser_version: string;
}

// 1. Create the profile. An inline proxy ({ url }) becomes a shared proxy that the
//    profile references through network.proxy_id.
const profile = await api<Profile>("POST", "/profiles", {
  name: `example-proxy-${Date.now()}`,
  network: { proxy: { url: proxyUrl } },
});
let proxyId: string | null = null;

try {
  proxyId = profile.network.proxy_id;
  if (!proxyId) throw new Error("The profile has no proxy_id");
  console.log(`profile ${profile.id} uses proxy ${proxyId}`);

  // 2. Probe the proxy. A bad proxy answers ok: false, not an HTTP error.
  const check = await api<ProxyCheck>("POST", `/proxies/${proxyId}/check`);
  console.log(`proxy check: ok=${check.ok} ip=${check.ip} country=${check.country}`);
  if (!check.ok) throw new Error("Proxy check failed. The proxy did not answer; check the URL and the credentials.");

  // 3. Start the profile. It launches with the proxy already applied.
  const session = await api<Session>("POST", `/profiles/${profile.id}/start`, {});
  console.log(`started pid ${session.pid}, browser ${session.browser_version}`);
  await api("POST", `/profiles/${profile.id}/stop`, {});
} finally {
  // Optional clean-up: ANT0_CLEANUP=1 deletes the profile for good, then its proxy.
  // A clean-up failure is logged and never replaces the original error.
  if (process.env.ANT0_CLEANUP === "1") {
    try {
      await api("DELETE", `/profiles/${profile.id}?permanent=true`);
      if (proxyId) await api("DELETE", `/proxies/${proxyId}`);
      console.log(proxyId ? "deleted the profile and the proxy" : "deleted the profile");
    } catch (cleanupError) {
      console.error(`clean-up failed: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`);
      process.exitCode = 1;
    }
  }
}
