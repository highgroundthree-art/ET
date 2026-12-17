import { storage } from "@/src/utils/storage";

// Empty means "same site as the web app" (the API is served from /api on the same address).
export const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL ?? "";
const TOKEN_KEY = "mrellis_token";
let token: string | null = null;

export async function loadToken() {
  token = (await storage.getItem(TOKEN_KEY, null)) as string | null;
  return token;
}
export async function setToken(t: string | null) {
  token = t;
  if (t) await storage.setItem(TOKEN_KEY, t);
  else await storage.removeItem(TOKEN_KEY);
}
export const authHeaders = (): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});

export async function api<T = any>(path: string, opts: { method?: string; body?: any } = {}): Promise<T> {
  const res = await fetch(`${BACKEND}/api${path}`, {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data?.detail;
    throw new Error(typeof d === "string" ? d : Array.isArray(d) ? d[0]?.msg ?? "Request failed" : "Request failed");
  }
  return data as T;
}

type StreamHandlers = { onDelta: (t: string) => void; onDone: (e: any) => void; onError: (m: string) => void };

// XHR-based SSE reader: fetch().body streaming is unavailable on Hermes.
export function streamPost(path: string, body: any, h: StreamHandlers) {
  const xhr = new XMLHttpRequest();
  let seen = 0;
  let buffer = "";
  let finished = false;
  const handle = (chunk: string) => {
    buffer += chunk;
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";
    for (const e of events) {
      if (!e.startsWith("data: ")) continue;
      try {
        const msg = JSON.parse(e.slice(6));
        if (msg.delta) h.onDelta(msg.delta);
        if (msg.done) { finished = true; h.onDone(msg); }
        if (msg.error) { finished = true; h.onError(msg.error); }
      } catch {}
    }
  };
  xhr.open("POST", `${BACKEND}/api${path}`);
  xhr.setRequestHeader("Content-Type", "application/json");
  Object.entries(authHeaders()).forEach(([k, v]) => xhr.setRequestHeader(k, v));
  xhr.onprogress = () => {
    const text = xhr.responseText;
    handle(text.slice(seen));
    seen = text.length;
  };
  xhr.onload = () => {
    const text = xhr.responseText;
    if (text.length > seen) handle(text.slice(seen) + "\n\n");
    if (xhr.status >= 400) {
      let m = "Something went wrong";
      try { m = JSON.parse(text).detail ?? m; } catch {}
      return h.onError(m);
    }
    if (!finished) h.onError("Connection ended early. Please retry.");
  };
  xhr.onerror = () => h.onError("Network problem. Check your connection and retry.");
  xhr.send(JSON.stringify(body));
  return () => xhr.abort();
}
