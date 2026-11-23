// List the profiles that are running and stop them. Dry run unless you pass --yes.
const token = process.env.ANT0_TOKEN;
if (!token) throw new Error("Set ANT0_TOKEN");
const apply = process.argv.includes("--yes");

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
    const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new Error(`${method} ${path} failed: ${res.status} ${err.error ?? ""} ${err.message ?? ""}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

// GET /v1/sessions lists every profile whose browser is up.
const { items } = await api<{ items: { profile_id: string; pid: number }[] }>("GET", "/sessions");
if (items.length === 0) {
  console.log("no running profiles");
  process.exit(0);
}
for (const s of items) console.log(`running: ${s.profile_id} (pid ${s.pid})`);

if (!apply) {
  console.log("dry run. Pass --yes to stop them.");
  process.exit(0);
}

// bulk-stop takes up to 50 ids per call and reports failures per id.
let stopped = 0;
for (let i = 0; i < items.length; i += 50) {
  const ids = items.slice(i, i + 50).map((s) => s.profile_id);
  const out = await api<{ updated: number; errors: { id: string; error: string; message: string }[] }>(
    "POST",
    "/profiles/bulk-stop",
    { ids },
  );
  stopped += out.updated;
  for (const e of out.errors) console.error(`${e.id}: ${e.error}: ${e.message}`);
}
console.log(`stopped ${stopped} of ${items.length}`);
