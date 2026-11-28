// Verifies Google AdMob server-side verification (SSV) callbacks.
// https://developers.google.com/admob/android/ssv
const KEYS_URL = "https://www.gstatic.com/admob/reward/verifier-keys.json";
let cache: { at: number; keys: Map<string, CryptoKey> } | null = null;

function b64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm + "=".repeat((4 - (norm.length % 4)) % 4);
  return Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
}

async function loadKeys(force = false): Promise<Map<string, CryptoKey>> {
  if (!force && cache && Date.now() - cache.at < 6 * 3600_000) return cache.keys;
  const res = await fetch(KEYS_URL);
  if (!res.ok) throw new Error("ssv_keys_unavailable");
  const json = (await res.json()) as { keys?: Array<{ keyId: number | string; base64: string }> };
  const keys = new Map<string, CryptoKey>();
  for (const k of json.keys ?? []) {
    const key = await crypto.subtle.importKey(
      "spki",
      b64ToBytes(k.base64),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    keys.set(String(k.keyId), key);
  }
  cache = { at: Date.now(), keys };
  return keys;
}

/** DER ECDSA signature -> raw r||s (64 bytes) as WebCrypto expects. */
function derToRaw(der: Uint8Array): Uint8Array<ArrayBuffer> {
  let i = 2;
  if (der[1]! & 0x80) i = 2 + (der[1]! & 0x7f);
  const read = () => {
    if (der[i++] !== 0x02) throw new Error("bad_sig");
    const len = der[i++]!;
    let v = der.slice(i, i + len);
    i += len;
    while (v.length > 32 && v[0] === 0) v = v.slice(1);
    const out = new Uint8Array(32);
    out.set(v, 32 - v.length);
    return out;
  };
  const r = read();
  const s = read();
  const raw = new Uint8Array(64);
  raw.set(r, 0);
  raw.set(s, 32);
  return raw;
}

/** Returns the verified query params, or null when the signature is invalid. */
export async function verifyAdmobSsv(rawQuery: string): Promise<URLSearchParams | null> {
  const q = rawQuery.startsWith("?") ? rawQuery.slice(1) : rawQuery;
  const idx = q.indexOf("&signature=");
  if (idx < 0) return null;
  const message = q.slice(0, idx);
  const params = new URLSearchParams(q);
  const sig = params.get("signature");
  const keyId = params.get("key_id");
  if (!sig || !keyId) return null;
  let keys = await loadKeys();
  if (!keys.has(keyId)) keys = await loadKeys(true);
  const key = keys.get(keyId);
  if (!key) return null;
  try {
    const ok = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      derToRaw(b64ToBytes(sig)),
      new TextEncoder().encode(message),
    );
    return ok ? params : null;
  } catch {
    return null;
  }
}
