// Katha "remind" helper: sends the daily practice reminder as a push notification.
//
// GET                      → { key }  the public key a browser needs to subscribe
// POST {"action":"run"}    → sends every reminder that is due (database schedule only, checked by x-cron-secret)
// POST {"action":"test"}   → sends a test to the signed-in person's own devices
//
// Deploy with "Verify JWT" off: the function does its own checks. It needs no secrets of its own. It makes its
// signing key on first use and keeps it in public.app_secrets, which only the service role can read.

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const APP = "https://krdgj8rtjp-pixel.github.io/Katha/";
const PUSH_HOST = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const COURSES: Record<string, string> = { si: "Sinhala", es: "Spanish", uz: "Uzbek", ta: "Tamil", sw: "Swahili" };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Sub = { user_id: string; endpoint: string; p256dh: string; auth: string; course?: string; streak?: number };
type Keys = { publicKey: string; sign: CryptoKey };

type Bytes = Uint8Array<ArrayBuffer>;
const enc = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const join = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};

async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${SERVICE}`, apikey: SERVICE, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  if (!r.ok) throw new Error(`database ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
const secret = async (name: string): Promise<string | null> =>
  (await db(`app_secrets?select=value&name=eq.${name}`))?.[0]?.value ?? null;

let cached: Keys | null = null;
async function keys(): Promise<Keys> {
  if (cached) return cached;
  let saved = await secret("vapid");
  if (!saved) {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const value = JSON.stringify(await crypto.subtle.exportKey("jwk", pair.privateKey));
    await db("app_secrets?on_conflict=name", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify({ name: "vapid", value }) });
    saved = await secret("vapid"); // another call may have saved its key first
  }
  const jwk = JSON.parse(saved!);
  const sign = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: jwk.x, y: jwk.y, d: jwk.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return cached = { publicKey: b64(join(new Uint8Array([4]), unb64(jwk.x), unb64(jwk.y))), sign };
}

async function hkdf(salt: Bytes, ikm: Bytes, info: Bytes, bytes: number) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, bytes * 8));
}
// Encrypts for one browser (RFC 8291, aes128gcm).
async function seal(sub: Sub, text: string) {
  const theirs = unb64(sub.p256dh);
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const mine = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const peer = await crypto.subtle.importKey("raw", theirs, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: peer }, pair.privateKey, 256));
  const ikm = await hkdf(unb64(sub.auth), shared, join(enc.encode("WebPush: info\0"), theirs, mine), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body); // record size 4096
}

async function send(sub: Sub, note: { title: string; body: string }): Promise<"sent" | "gone" | "failed"> {
  try {
    const url = new URL(sub.endpoint);
    if (url.protocol !== "https:" || !PUSH_HOST.test(url.hostname)) return "failed";
    const { publicKey, sign } = await keys();
    const head = b64(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
    const claims = b64(enc.encode(JSON.stringify({ aud: url.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP })));
    const sig = b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, sign, enc.encode(`${head}.${claims}`)));
    const r = await fetch(url, {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: `vapid t=${head}.${claims}.${sig}, k=${publicKey}`,
        "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
        TTL: "10800", Urgency: "normal", Topic: "katha-daily",
      },
      body: await seal(sub, JSON.stringify(note)),
    });
    if (r.ok) { await r.body?.cancel(); return "sent"; }
    const why = (await r.text()).slice(0, 200);
    if (r.status === 404 || r.status === 410) {
      await db(`push_subscriptions?user_id=eq.${sub.user_id}&endpoint=eq.${encodeURIComponent(sub.endpoint)}`, { method: "DELETE" });
      return "gone";
    }
    console.error("push refused", url.hostname, r.status, why);
  } catch (e) { console.error("push failed", String(e)); }
  return "failed";
}

function note(s: Sub) {
  const course = COURSES[s.course ?? ""] ?? "language";
  return (s.streak ?? 0) > 0
    ? { title: `Keep your ${s.streak}-day streak`, body: `You haven't practiced ${course} today. One short lesson is enough.` }
    : { title: `Time for a little ${course}`, body: "One short lesson starts a new streak." };
}
async function sendAll(subs: Sub[], make: (s: Sub) => { title: string; body: string }) {
  const n = { sent: 0, gone: 0, failed: 0 };
  for (let i = 0; i < subs.length; i += 20) {
    for (const r of await Promise.all(subs.slice(i, i + 20).map((s) => send(s, make(s))))) n[r]++;
  }
  return n;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    if (req.method === "GET") return json(200, { key: (await keys()).publicKey });
    if (req.method !== "POST") return json(405, { error: "GET or POST only" });
    const { action } = await req.json().catch(() => ({}));

    if (action === "run") {
      const given = req.headers.get("x-cron-secret");
      if (!given || given !== await secret("cron")) return json(401, { error: "Not allowed." });
      return json(200, await sendAll(await db("rpc/take_due_reminders", { method: "POST", body: "{}" }) ?? [], note));
    }
    if (action === "test") {
      const auth = req.headers.get("Authorization") ?? "";
      if (!auth.startsWith("Bearer ")) return json(401, { error: "Sign in first." });
      const who = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: auth, apikey: req.headers.get("apikey") || ANON } });
      const user = who.ok ? await who.json() : null;
      if (!user?.id) return json(401, { error: "Please sign in again." });
      const subs = await db(`push_subscriptions?select=user_id,endpoint,p256dh,auth&user_id=eq.${user.id}&order=updated_at.desc&limit=10`);
      return json(200, await sendAll(subs ?? [], () => ({ title: "Katha reminders are on", body: "This is what your daily reminder will look like." })));
    }
    return json(400, { error: "Unknown action." });
  } catch (e) {
    console.error(String(e));
    return json(500, { error: "Reminders aren't working right now." });
  }
});
